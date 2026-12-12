/**
 * hallucination-checker.js
 * 公開する日本語記事（titleJa + bodyJa）が元記事で裏付けられているかを検証する。
 *
 * 2026-12-12 改修:
 *   以前は X 投稿文（200字）だけを RSS の概要と照合しており、実際に公開する
 *   1200〜2000字の本文は一切検証していなかった。また API 失敗・解析不能時は
 *   LOW（問題なし）扱いで素通りさせていた。
 *   現在は本文を元記事の取得テキスト（sourceText）と照合し、検証できなかった
 *   記事は公開しない（fail-closed）。公開しなかった記事は公開済みにならないので、
 *   次回以降の候補に残る。
 *
 * 使い方:
 *   const { checkHallucination, checkArticles } = require("./hallucination-checker.js");
 */

const Anthropic = require("@anthropic-ai/sdk");

const MODEL = "claude-haiku-4-5-20251001";
const MAX_SOURCE_CHARS = 6000;
const MAX_BODY_CHARS = 5000;

// 公開を止める判定。UNVERIFIED は検証そのものができなかった場合。
const BLOCKING_SCORES = new Set(["HIGH", "UNVERIFIED"]);

function createClient() {
  const apiKey = process.env.ANTHROPIC_API_KEY;
  if (!apiKey) return null;
  return new Anthropic({ apiKey });
}

// ─────────────────────────────────────────────────────────────
// BIM/AEC ドメイン固有の断言パターン（静的・参考情報）
// ─────────────────────────────────────────────────────────────

const ASSERTION_PATTERNS = [
  /に対応(しました|済み|)/,
  /が可能(になりました|です|)/,
  /を(廃止|削除|サポート終了)/,
  /バージョン\s*[\d.]+/,
  /v\s*[\d.]+/,
  /IFC\s*[\d.x]+/,
  /ISO\s*\d+/,
  /建基法/,
  /\d{4}年\d{1,2}月/,
  /無償|有償|無料|有料/,
  /買収|合併|統合|廃業/,
];

function staticRiskCheck(text) {
  return ASSERTION_PATTERNS.map((p) => (text.match(p) || [])[0]).filter(Boolean);
}

// ─────────────────────────────────────────────────────────────
// Claude による本文の裏付け検証
// ─────────────────────────────────────────────────────────────

const SYSTEM_PROMPT = `あなたはBIM/AEC専門メディアの校閲担当です。元記事と、それをもとに書かれた日本語記事を照合し、元記事で裏付けられない「具体的な事実の断定」を探します。

【検証対象（裏付けが必要）】
- 数値・金額・割合・日付・期限・バージョン番号
- 製品名・機能・対応フォーマット・提供開始の有無
- 企業間の提携・買収・出資・契約、人事
- 日本での提供状況・国内代理店・国内価格・国内の導入企業
- 法規・制度・政策の具体的な内容や決定事項
- 発言の引用、調査結果

【検証対象外（裏付け不要）】
- 編集上の分析・示唆・見通し（例:「国内ゼネコンのワークフローにも影響しうる」）
- 広く知られた業界の一般的な文脈（例: 国交省がBIM/CIMを推進していること）
- 元記事の内容の言い換え・要約

【判定】
- HIGH: 元記事で裏付けられない具体的な事実の断定が1つ以上ある
- MEDIUM: 事実の誤りではないが、誇張・ニュアンスのずれがある
- LOW: 問題なし

JSONのみを返す:
{"score": "LOW" | "MEDIUM" | "HIGH", "flags": ["裏付けのない記述（記事からそのまま抜き出す）"], "reason": "判定理由を1文で"}`;

/**
 * 検証に使う元記事テキスト。取得本文が無ければ RSS の概要。
 * @param {{ sourceText?: string, summary?: string }} article
 * @returns {string}
 */
function sourceTextOf(article) {
  return (article.sourceText || article.summary || "").slice(0, MAX_SOURCE_CHARS);
}

/**
 * Claude の応答から判定JSONを取り出す。形式が崩れていれば null。
 * @param {string} text
 * @returns {{ score: string, flags: string[], reason: string } | null}
 */
function parseVerdict(text) {
  const jsonMatch = (text || "").match(/\{[\s\S]*\}/);
  if (!jsonMatch) return null;
  try {
    const parsed = JSON.parse(jsonMatch[0]);
    const score = String(parsed.score || "").toUpperCase();
    if (!["LOW", "MEDIUM", "HIGH"].includes(score)) return null;
    return {
      score,
      flags: Array.isArray(parsed.flags) ? parsed.flags.map(String) : [],
      reason: String(parsed.reason || ""),
    };
  } catch {
    return null;
  }
}

async function deepCheck(article, client) {
  const prompt = `## 元記事
タイトル: ${article.title}
URL: ${article.link}

${sourceTextOf(article) || "（本文なし）"}

## 日本語記事
見出し: ${article.titleJa || ""}

${(article.bodyJa || "").slice(0, MAX_BODY_CHARS)}`;

  try {
    const response = await client.messages.create({
      model: MODEL,
      max_tokens: 800,
      system: SYSTEM_PROMPT,
      messages: [{ role: "user", content: prompt }],
    });
    const text = response.content
      .filter((b) => b.type === "text")
      .map((b) => b.text)
      .join("");
    const verdict = parseVerdict(text);
    if (!verdict) {
      return { score: "UNVERIFIED", flags: [], reason: "判定を解析できなかった — 今回は公開しない" };
    }
    return verdict;
  } catch (err) {
    return { score: "UNVERIFIED", flags: [], reason: `API呼び出し失敗（${err.message}）— 今回は公開しない` };
  }
}

// ─────────────────────────────────────────────────────────────
// メイン検証関数
// ─────────────────────────────────────────────────────────────

/**
 * 1件の記事の裏付けを検証する。
 * @param {object} article - titleJa / bodyJa / sourceText を持つ記事
 * @param {{ client?: object|null }} [options] - テスト用にクライアントを差し替えられる
 * @returns {Promise<{ score: string, flags: string[], reason: string }>}
 */
async function checkHallucination(article, { client = createClient() } = {}) {
  const body = article.bodyJa || "";
  if (!body.trim()) {
    return { score: "UNVERIFIED", flags: [], reason: "本文なし — 公開対象外" };
  }

  const staticFlags = staticRiskCheck(body);

  // APIキーが無い環境（ローカル確認など）では静的チェックのみ。
  // 本番は summarize 段階でキー必須なので、ここを素通りする記事は出ない。
  if (!client) {
    return {
      score: staticFlags.length === 0 ? "LOW" : "MEDIUM",
      flags: staticFlags,
      reason: "ANTHROPIC_API_KEY 未設定 — 静的チェックのみ",
    };
  }

  const verdict = await deepCheck(article, client);
  return { ...verdict, flags: [...new Set([...verdict.flags, ...staticFlags])] };
}

/**
 * 複数記事を検証して hallucinationRisk を付与する。
 * HIGH と UNVERIFIED は公開しない。
 * @param {object[]} articles
 * @param {{ client?: object|null, delayMs?: number }} [options]
 * @returns {Promise<{ passed: object[], blocked: object[] }>}
 */
async function checkArticles(articles, { client = createClient(), delayMs = 200 } = {}) {
  if (!client) {
    console.log("[HallucinationChecker] ANTHROPIC_API_KEY 未設定 — 静的チェックのみ");
  }

  const passed = [];
  const blocked = [];

  for (const article of articles) {
    const risk = await checkHallucination(article, { client });
    const enriched = { ...article, hallucinationRisk: risk };

    if (BLOCKING_SCORES.has(risk.score)) {
      console.log(`[HallucinationChecker] ❌ ${risk.score} → 公開しない: ${article.title?.slice(0, 50)}`);
      console.log(`   理由: ${risk.reason}`);
      risk.flags.slice(0, 3).forEach((f) => console.log(`   - ${String(f).slice(0, 80)}`));
      blocked.push(enriched);
    } else {
      if (risk.score === "MEDIUM") {
        console.log(`[HallucinationChecker] ⚠️  MEDIUM: ${article.title?.slice(0, 50)} — ${risk.reason}`);
      }
      passed.push(enriched);
    }

    if (delayMs > 0) await new Promise((r) => setTimeout(r, delayMs));
  }

  console.log(`[HallucinationChecker] 通過: ${passed.length}件 / 公開見送り: ${blocked.length}件`);
  return { passed, blocked };
}

module.exports = { checkHallucination, checkArticles, parseVerdict, BLOCKING_SCORES };
