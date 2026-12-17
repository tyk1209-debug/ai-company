/**
 * summarize.js
 * Claude APIを使って記事本文を取得・読解し、専門家視点のX投稿文を生成する
 *
 * 各記事に以下を追加する:
 *   xPostBody : string  （X投稿本文。URL・ハッシュタグを除いた140字以内）
 *   japaneseSummary : string  （後方互換用。xPostBodyと同じ値）
 */

const Anthropic = require("@anthropic-ai/sdk");
const { fetchArticleText } = require("./fetchArticle.js");

// ─────────────────────────────────────────────────────────────
// Claude APIクライアント
// ─────────────────────────────────────────────────────────────

function createClient() {
  const apiKey = process.env.ANTHROPIC_API_KEY;
  if (!apiKey) return null;
  return new Anthropic({ apiKey });
}

function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

// ─────────────────────────────────────────────────────────────
// 記事本文を取得（URLフェッチ → フォールバック: RSSのsummary）
// ─────────────────────────────────────────────────────────────

async function getArticleBody(article) {
  // まずURLから全文取得を試みる
  if (article.link) {
    const fetched = await fetchArticleText(article.link);
    if (fetched && fetched.length > 200) {
      return fetched;
    }
  }
  // フォールバック: RSSのsummaryフィールド
  return (article.summary || "").slice(0, 1500);
}

// ─────────────────────────────────────────────────────────────
// 専門家コメント付きX投稿文を生成
// ─────────────────────────────────────────────────────────────

const SYSTEM_PROMPT = `あなたはBIM・AEC・建設DX分野の専門編集者です。日本のBIM/AEC実務者（設計事務所・ゼネコン・サブコン・FM事業者）が読む専門メディアの編集を担当しています。
記事を読んで、以下をJSON形式で返してください。

【出力形式】
{
  "relevant": true,
  "titleJa": "日本語の見出し（25〜40文字、読者が思わずクリックしたくなる表現）",
  "bodyJa": "サイト掲載用の詳細記事（1200〜2000文字）",
  "xPost": "X投稿本文（200字以内。絵文字と本文のみ。URLやハッシュタグは含めない）"
}

【relevantの判定ルール】
- BIM・AEC・建設DX・設計ソフト（Revit/Archicad/IFC等）・建設テックに直接関係する場合は true
- 以下のいずれかに該当する場合は false（titleJa/bodyJa/xPostは空文字でよい）:
  - 建築の文化・歴史・芸術・哲学・社会論（ダンス、宇宙観、植民地主義等）
  - 一般的なAI話題でBIM/建設現場との接続が皆無
  - 不動産マーケット・住宅価格・建売情報
  - 建設業界と無関係なイベント・受賞・人物紹介

【titleJaのルール】（relevant: true のときのみ）
- ニュースの核心を一文で表す
- 「〜が変わる」「〜の衝撃」「〜ついに登場」など引きのある表現を使う
- 専門用語はそのまま使ってよい（BIM、IFC、デジタルツイン等）
- 体言止めOK

【bodyJaのルール】（relevant: true のときのみ）— サイト掲載用の深い解説記事
⚠️ 必ず1200文字以上2000文字以下で書くこと。これより短い場合は不合格です。
- 単なる翻訳・要約は禁止。日本市場の文脈と編集視点を必ず加えること
- 以下の5部構成で書く（各部の見出しは【】付きで明示し、各部の文字数を必ず守ること）:
  1. 【背景】なぜこのニュースが生まれたか、業界の文脈・前史（最低200文字）
  2. 【内容】何が発表・実現されたか、具体的な機能・数値・仕様・対象ユーザー（最低250文字）
  3. 【技術的ポイント】BIM/AEC専門家が注目すべき技術的詳細・既存技術との比較（最低250文字）
  4. 【業界への影響】グローバルな業界全体・プロジェクト・現場にどう影響するか（最低250文字）
  5. 【日本への影響】日本市場特有の視点で、以下のうち該当するものを必ず2つ以上含めて具体的に書く（最低250文字）:
     - 国土交通省BIM/CIMロードマップや建築BIM推進会議など国内政策との関係
     - 日本で使う場合に確認すべき点（取り扱い・国内サポート・日本語対応の有無など。元記事に無ければ「確認が必要」と書く）
     - 国内の設計事務所・ゼネコン・サブコンの実務ワークフローへの示唆
     - 国内競合製品（GLOOBE、Rebroなど）との位置づけ
     - 日本の法規・確認申請・施工ルール・商習慣との整合性
     - 海外との時差・言語・人材スキルなど国内導入時の論点
- 各部は必ず具体的な説明を含める。「〜が期待されます」「〜が重要です」のような曖昧な表現だけで終わらせない
- 一次情報に書かれていない事実は推測で補わない。一般的に公知の業界文脈や日本市場の構造についてのみ編集視点を加える
- 元記事に出てこない企業の行動・戦略・導入実績・対応予定を、社名を挙げて断定しない（例:「大林組が既に導入」「福井コンピュータが先行投資」は不可）。【日本への影響】は「〜する場合は〜が論点になる」「〜への影響が考えられる」のように、示唆であることが分かる書き方にする
- 数値・年・頻度は元記事の表記と必ず一致させる（例: one every two months は「2カ月に1カ所」であり「毎月2カ所」ではない）
- 専門用語（BIM、IFC、デジタルツイン、LOD等）はそのまま使用
- 海外企業の社名・製品名は英語表記のまま書く（例: Nemetschek、Autodesk、Graphisoft、Trimble、Bentley、Dassault Systèmes）。カタカナに音訳しない（「ネメシス」「オートデスク」等は禁止）
- 日本企業の社名は日本語の正式表記で書く（例: 大林組、竹中工務店、福井コンピュータ）。ローマ字にしない
- ですます調で統一する
- 合計1200〜2000文字を絶対厳守する（1000文字以下は禁止）
- 各部の見出し（【背景】等）を含めて改行を入れて読みやすくする

【xPostのルール】（relevant: true のときのみ）— X（Twitter）用のコンパクトな引きつけ投稿
- 冒頭に建設・設計関連の絵文字を必ず1つ入れる（🏗️🔧📐💡🖥️🏢📊🔩⚙️など）
- 「このニュースの一番重要な点」を1〜2文で表現する
- 読んだ人が「詳しく知りたい」と思うような引きになる表現を使う
- タイトルをそのまま訳した文章は禁止
- 驚き・問いかけ・インパクトのある表現を優先する
- 体言止め・箇条書き禁止。自然な日本語で書く
- URLやハッシュタグは含めない（後でワークフローが付与する）
- 200字以内を目安に、できるだけ内容を充実させる（短くしすぎない）
- JSON以外は返さない`;

async function generateXPostBody(article, articleBody, feedbackText = "") {
  const client = createClient();
  if (!client) return { xPost: "", titleJa: "", bodyJa: "" };

  const prompt = `記事タイトル: ${article.title}

記事本文:
${articleBody.slice(0, 5000)}

上記を読んで、JSONで返してください。
${feedbackText ? `\n【追加修正指示】\n${feedbackText}` : ""}`;

  try {
    const response = await client.messages.create({
      model:      "claude-haiku-4-5-20251001",
      max_tokens: 6000,
      system:     SYSTEM_PROMPT,
      messages:   [{ role: "user", content: prompt }],
    });

    const raw = response.content
      .filter((b) => b.type === "text")
      .map((b) => b.text)
      .join("")
      .trim();

    const jsonMatch = raw.match(/\{[\s\S]*\}/);
    if (!jsonMatch) return { xPost: raw.slice(0, 140), titleJa: "", bodyJa: "" };

    const parsed = JSON.parse(jsonMatch[0]);
    return {
      relevant: parsed.relevant !== false, // 明示的にfalseの場合のみ除外
      xPost:   (parsed.xPost   || "").slice(0, 210),
      titleJa: (parsed.titleJa || "").slice(0, 60),
      bodyJa:  (parsed.bodyJa  || "").slice(0, 5000),
    };
  } catch (err) {
    console.error(`[summarize] Claude API エラー: ${err.message}`);
    // JSONの崩れは生成品質の問題、それ以外は通信・API側の障害として区別する。
    // 障害を記事の落選として記録すると、良い記事が候補から消えてしまう。
    const apiError = !(err instanceof SyntaxError);
    return { relevant: true, xPost: "", titleJa: "", bodyJa: "", apiError };
  }
}

const REQUIRED_BODY_SECTIONS = ["【背景】", "【内容】", "【技術的ポイント】", "【業界への影響】", "【日本への影響】"];
const MOJIBAKE_PATTERN = /[�]|縲|繝|窶|�/;

function validateGeneratedContent(result) {
  const issues = [];
  const titleJa = (result.titleJa || "").trim();
  const bodyJa = (result.bodyJa || "").trim();
  const xPost = (result.xPost || "").trim();

  if (!titleJa) issues.push("titleJa が空です");
  if (!bodyJa) issues.push("bodyJa が空です");
  if (!xPost) issues.push("xPost が空です");

  if (MOJIBAKE_PATTERN.test(titleJa) || MOJIBAKE_PATTERN.test(bodyJa) || MOJIBAKE_PATTERN.test(xPost)) {
    issues.push("文字化けの疑いがある文字列が含まれています");
  }

  if (titleJa.length > 60) {
    issues.push("titleJa が長すぎます");
  }

  if (bodyJa.length < 1200) {
    issues.push(`bodyJa が 1200 文字未満です（現在 ${bodyJa.length} 文字）`);
  }

  for (const section of REQUIRED_BODY_SECTIONS) {
    if (!bodyJa.includes(section)) {
      issues.push(`${section} が不足しています`);
    }
  }

  return {
    valid: issues.length === 0,
    issues,
  };
}

// ─────────────────────────────────────────────────────────────
// カテゴリ別ハッシュタグ定義
// ─────────────────────────────────────────────────────────────

const CATEGORY_HASHTAGS = {
  REVIT:         "#Revit #BIM",
  ARCHICAD:      "#Archicad #BIM",
  BIM_ECOSYSTEM: "#BIM #建設DX",
  BIM_AI:        "#BIM #建設DX",
  IFC:           "#IFC #BIM",
  AI_DX:         "#建設DX #AI",
  GLOOBE:        "#GLOOBE #BIM",
  OTHER:         "#BIM #AEC",
};

/**
 * カテゴリに対応するハッシュタグ文字列を返す
 * @param {string|undefined} category
 * @returns {string}
 */
function getHashtags(category) {
  if (!category) return CATEGORY_HASHTAGS.OTHER;
  const key = category.toUpperCase().replace(/[^A-Z_]/g, "_");
  return CATEGORY_HASHTAGS[key] || CATEGORY_HASHTAGS.OTHER;
}

/**
 * xPost本文にハッシュタグを末尾付与する（140字超えの場合は本文を切り詰める）
 * @param {string} xPost
 * @param {string} hashtags
 * @returns {string}
 */
function appendHashtags(xPost, hashtags) {
  const suffix = " " + hashtags;
  const combined = xPost + suffix;
  // URL(23字)+改行(1字)=24字を差し引いた256字が実質上限
  if ([...combined].length <= 256) return combined;
  // 超過する場合は本文を切り詰めてハッシュタグを付与
  const maxBodyLen = 256 - [...suffix].length;
  return [...xPost].slice(0, maxBodyLen).join("") + suffix;
}

// ─────────────────────────────────────────────────────────────
// 1件処理
// ─────────────────────────────────────────────────────────────

/**
 * 公開しない記事。rejectReason は selection.js が「次回も候補に残すか」の判断に使う。
 * @param {object} article
 * @param {"irrelevant"|"quality"|"api_error"} rejectReason
 */
function rejected(article, rejectReason) {
  return { ...article, relevant: false, rejectReason, xPostBody: "", japaneseSummary: "", bodyJa: "", titleJa: "" };
}

async function summarizeArticle(article) {
  const client = createClient();
  if (!client) {
    console.log("[summarize] ANTHROPIC_API_KEY 未設定 — スキップ");
    return { ...article, xPostBody: "", japaneseSummary: "", bodyJa: "" };
  }

  console.log(`[summarize] 処理中: ${article.title?.slice(0, 50)}`);
  const body    = await getArticleBody(article);
  console.log(`[summarize] 記事本文取得: ${body.length}文字`);
  let result = await generateXPostBody(article, body);

  // 適切性チェック: relevant=false の場合は除外フラグを立てて早期リターン
  if (result.relevant === false) {
    console.log(`[summarize] ⛔ 不適切と判定 — 除外: ${article.title?.slice(0, 60)}`);
    return rejected(article, "irrelevant");
  }

  let quality = validateGeneratedContent(result);
  if (!quality.valid) {
    console.log(`[summarize] 品質再生成: ${quality.issues.join(" / ")}`);
    result = await generateXPostBody(
      article,
      body,
      `以下の問題を修正してください: ${quality.issues.join("、")}。
titleJa / bodyJa / xPost を自然な日本語で作り直し、特に bodyJa は5部構成（【背景】【内容】【技術的ポイント】【業界への影響】【日本への影響】）と1200文字以上を厳守してください。【日本への影響】では国土交通省BIM/CIM、建築BIM推進会議、国内法規、商習慣、実務ワークフローなどの観点から書き、元記事に無い企業の行動や導入実績は断定しないでください。`
    );
    quality = validateGeneratedContent(result);
  }

  if (result.apiError) return rejected(article, "api_error");

  if (!quality.valid) {
    console.log(`[summarize] ⛔ 品質基準未達で除外: ${article.title?.slice(0, 60)}`);
    return rejected(article, "quality");
  }

  console.log(`[summarize] 投稿文生成: ${result.xPost.length > 0 ? "成功" : "空（失敗）"}`);
  console.log(`[summarize] 日本語タイトル: ${result.titleJa || "（生成失敗）"}`);
  console.log(`[summarize] 日本語本文: ${result.bodyJa.length > 0 ? `${result.bodyJa.length}文字` : "（生成失敗）"}`);

  const hashtags   = getHashtags(article.category);
  const xPostFinal = result.xPost ? appendHashtags(result.xPost, hashtags) : "";
  console.log(`[summarize] ハッシュタグ付与: ${hashtags} → ${[...xPostFinal].length}字`);

  return {
    ...article,
    relevant:        true,
    titleJa:         result.titleJa,
    bodyJa:          result.bodyJa,
    xPostBody:       xPostFinal,
    japaneseSummary: xPostFinal, // 後方互換
    // ファクトチェック（hallucination-checker.js）が本文の裏付けに使う元記事テキスト。
    // 第三者の著作物なので news.js で保存前に必ず取り除く（data/ は公開リポジトリにコミットされる）。
    sourceText:      body,
  };
}

// ─────────────────────────────────────────────────────────────
// 複数件処理
// ─────────────────────────────────────────────────────────────

async function summarizeArticles(articles, options = {}) {
  const limit  = options.limit ?? 5;
  const target = articles.slice(0, limit);
  const rest   = articles.slice(limit);

  const results = [];
  for (let i = 0; i < target.length; i++) {
    results.push(await summarizeArticle(target[i]));
    if (i < target.length - 1) await sleep(300);
  }

  const restWithEmpty = rest.map((a) => ({
    ...a,
    relevant:        true,
    xPostBody:       "",
    japaneseSummary: "",
    bodyJa:          "",
  }));

  return [...results, ...restWithEmpty];
}

// ─────────────────────────────────────────────────────────────
// ファクトチェックの指摘を反映した書き直し
// ─────────────────────────────────────────────────────────────

/**
 * 指摘された記述を直した記事を返す。書き直しが品質基準を満たさなければ null。
 * 返した記事は必ず再度ファクトチェックに通すこと（ここでは合否を判定しない）。
 * @param {object} article - titleJa / bodyJa / sourceText / hallucinationRisk を持つ記事
 * @returns {Promise<object|null>}
 */
async function reviseFlaggedArticle(article) {
  const risk = article.hallucinationRisk || {};
  const flags = (risk.flags || [])
    // 「に対応」等の静的パターンの断片は、どこを直すべきか伝わらないので渡さない
    .filter((f) => String(f).length > 10)
    .map((f) => `- ${f}`).join("\n");
  const result = await generateXPostBody(
    article,
    article.sourceText || article.summary || "",
    `以下は前回の原稿です。校閲で「元記事で裏付けられない断定」が見つかりました。
指摘箇所は、元記事どおりに直すか、根拠が無ければ削除してください。新しい事実は足さないでください。
5部構成（【背景】【内容】【技術的ポイント】【業界への影響】【日本への影響】）と1200文字以上は維持してください。

校閲の指摘: ${risk.reason || ""}
${flags}

前回の見出し: ${article.titleJa}
前回の本文:
${article.bodyJa}`
  );
  if (result.relevant === false || !validateGeneratedContent(result).valid) return null;

  const { hallucinationRisk, ...rest } = article;
  const xPostFinal = appendHashtags(result.xPost, getHashtags(article.category));
  return { ...rest, titleJa: result.titleJa, bodyJa: result.bodyJa, xPostBody: xPostFinal, japaneseSummary: xPostFinal };
}

// ─────────────────────────────────────────────────────────────
// フィードバック付き再生成
// ─────────────────────────────────────────────────────────────

async function summarizeWithFeedback(article, feedbackText) {
  const client = createClient();
  if (!client) return article;

  const body = await getArticleBody(article);

  const prompt = `記事タイトル: ${article.title}

記事本文:
${body.slice(0, 2500)}

現在の投稿文:
${article.xPostBody || article.japaneseSummary || "（なし）"}

【修正依頼】: ${feedbackText}

修正した投稿文（140字以内）を作成してください。`;

  try {
    const response = await client.messages.create({
      model:      "claude-haiku-4-5-20251001",
      max_tokens: 300,
      system:     SYSTEM_PROMPT,
      messages:   [{ role: "user", content: prompt }],
    });

    const text = response.content
      .filter((b) => b.type === "text")
      .map((b) => b.text)
      .join("")
      .trim()
      .slice(0, 140);

    return {
      ...article,
      xPostBody:       text,
      japaneseSummary: text,
      fixedByFeedback: true,
    };
  } catch {
    return article;
  }
}

module.exports = {
  summarizeArticle,
  summarizeArticles,
  reviseFlaggedArticle,
  summarizeWithFeedback,
};
