/**
 * scoreNews.js
 * キーワードスコアリング・カテゴリ分類・鮮度スコアを付与する
 *
 * 各記事に以下を追加する:
 *   category       : string
 *   categoryHits   : string[]
 *   keywordHits    : string[]
 *   score          : number
 *   freshnessScore : number
 */

// ─────────────────────────────────────────────────────────────
// スコア用キーワード定義
// BIM/AEC関連キーワードを高スコアにして、
// 汎用AIキーワードだけの記事が上位に来ないようにする
// ─────────────────────────────────────────────────────────────

const SCORE_KEYWORDS = [
  // 最優先 BIM固有 (5点)
  { word: "revit",            score: 5 },
  { word: "archicad",         score: 5 },
  { word: "gloobe",           score: 5 },
  { word: "ifc",              score: 5 },
  { word: "openbim",          score: 5 },
  { word: "buildingsmart",    score: 5 },
  { word: "open bim",         score: 5 },

  // 高優先 BIM/AECコア (3点)
  { word: "bim",              score: 3 },
  { word: "aec",              score: 3 },
  { word: "digital twin",     score: 3 },
  { word: "graphisoft",       score: 3 },
  { word: "autodesk",         score: 3 },
  { word: "bimx",             score: 3 },
  { word: "gdl",              score: 3 },
  { word: "dynamo",           score: 3 },
  { word: "construction cloud", score: 3 },
  { word: "福井コンピュータ",   score: 3 },

  // 周辺テーマ / AEC接続しやすいテック (2点)
  { word: "construction tech",  score: 2 },
  { word: "建設dx",             score: 2 },
  { word: "construction dx",    score: 2 },
  { word: "design automation",  score: 2 },
  { word: "interoperability",   score: 2 },
  { word: "plugin",             score: 2 },
  { word: "api",                score: 2 },
  { word: "automation",         score: 2 },
  { word: "generative design",  score: 2 },
  { word: "bim 360",            score: 2 },
  { word: "cim",                score: 2 },
  { word: "robotics",           score: 2 },
  { word: "contech",            score: 2 },

  // 日本語の実務語 (2〜3点)
  // 採点語がほぼ英語だったため、国内記事は「図面AI」「積算」のような実務直結の
  // 内容でも閾値に届かず、英語媒体ばかりが候補に残っていた（2026-12-17 追加）。
  { word: "デジタルツイン",     score: 3 },
  { word: "図面",               score: 2 },
  { word: "積算",               score: 2 },
  { word: "点群",               score: 2 },
  { word: "3dモデル",           score: 2 },
  { word: "施工管理",           score: 2 },
  { word: "施工計画",           score: 2 },
  { word: "工程表",             score: 2 },
  { word: "建設テック",         score: 2 },
  { word: "確認申請",           score: 2 },

  // 汎用テック (1点) - 単独では上位に来ない
  { word: "ai",               score: 1 },
  { word: "llm",              score: 1 },
  { word: "agent",            score: 1 },
  { word: "copilot",          score: 1 },
  { word: "generative ai",    score: 1 },
  { word: "workflow",         score: 1 },
];

// ─────────────────────────────────────────────────────────────
// ソース信頼度（ベースライン加点）
//
// AEC専門ソースは「その媒体が出している時点でAEC文脈」なので、
// 英語タイトルにBIM系キーワードが無くても実務価値が高い。
// キーワード一致だけで判定すると、AEC Magazine や Autodesk の
// 中核ニュースが軒並み閾値を割って落ちるため、媒体そのものを加点する。
//
// 逆に汎用メディア（Dezeen / ArchDaily / NVIDIA / 日経クロステック）は
// 0点のままにして、キーワードで実力勝負させる。
// ─────────────────────────────────────────────────────────────

const SOURCE_TRUST = {
  // 日本のBIM政策・実務に直結（編集方針の最重要軸「日本への影響」）
  "国土交通省 建築BIM推進会議": 5,
  "BIMゲート": 5,

  // BIMベンダー・標準化団体の一次情報
  "Autodesk AEC Blog": 4,
  "Autodesk News": 4,
  "Graphisoft Blog": 4,
  "Graphisoft Japan": 4,
  "グラフィソフトジャパン（PR TIMES）": 4,
  "buildingSMART International": 4,
  "Nemetschek Newsroom": 4,

  // AEC専門メディア
  "AEC Magazine": 3,
  "Construction Dive": 3,
  "ITmedia BUILT": 3,
  "Architosh": 3,
  "BIM Corner": 3,
  "PBC Today": 2,
};

function getSourceTrust(source) {
  return SOURCE_TRUST[(source || "").trim()] || 0;
}

// ─────────────────────────────────────────────────────────────
// カテゴリ定義
// ─────────────────────────────────────────────────────────────

const CATEGORY_KEYWORDS = {
  REVIT:          ["revit", "dynamo", "autodesk revit", "revit api"],
  ARCHICAD:       ["archicad", "graphisoft", "gdl", "bimx"],
  GLOOBE:         ["gloobe", "福井コンピュータ", "fukuisoftware"],
  IFC:            ["ifc", "openbim", "open bim", "buildingsmart", "ifc4", "ifcjs", "bsdd"],
  BIM_AI:         ["bim ai", "bim ml", "bim automation", "ai bim", "bim agent", "bim copilot"],
  BIM_ECOSYSTEM:  ["bim", "aec", "construction cloud", "digital twin", "design automation", "bim 360", "bim collaboration"],
  AI_DX:          ["ai", "llm", "generative ai", "copilot", "agent", "建設dx", "construction dx", "construction tech"],
};

const CATEGORY_ORDER = [
  "REVIT",
  "ARCHICAD",
  "GLOOBE",
  "IFC",
  "BIM_AI",
  "BIM_ECOSYSTEM",
  "AI_DX",
  "OTHER",
];

// ─────────────────────────────────────────────────────────────
// ヘルパー
// ─────────────────────────────────────────────────────────────

/**
 * "bim" と AI関連キーワードが別々に含まれる場合を検出する
 */
function detectBimAi(text) {
  return (
    wordMatch(text, "bim") &&
    (wordMatch(text, "ai") || wordMatch(text, "llm") || text.includes("automation"))
  );
}

/** カテゴリ判定用。ベンダー公式など、配信元名が分類の手がかりになるため含める。 */
function getCategoryText(article) {
  return `${article.title} ${article.summary} ${article.source}`.toLowerCase();
}

// WordPress のRSSが概要の末尾に付ける定型文。媒体名が入るため採点前に取り除く。
const FEED_BOILERPLATE = /The post .{0,300}? (?:appeared first on|first appeared on) .{0,80}$/i;

/**
 * 採点用。配信元名は含めない。
 * 以前は配信元名と、RSS概要の定型文「appeared first on AEC Magazine」の両方が
 * "aec" に一致して+3点され、媒体加点の3点と合わせて中身に関係なく
 * AEC Magazine の全記事が閾値（6点）に達していた（2026-12-17 修正）。
 * 配信元の評価は SOURCE_TRUST だけで行う。
 */
function getScoringText(article) {
  const summary = (article.summary || "").replace(FEED_BOILERPLATE, " ");
  return `${article.title} ${summary}`.toLowerCase();
}

/**
 * 単語境界マッチ: 短いキーワード（3文字以下）はスペースや文字境界で区切られた場合のみマッチ
 * これにより "ai" が "ArchDaily" や "capitalism" に誤マッチするのを防ぐ
 */
function wordMatch(text, word) {
  // 英数字のみの短いキーワードは単語境界マッチ
  if (/^[a-z0-9 ]+$/.test(word) && word.length <= 4) {
    const escaped = word.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    return new RegExp(`\\b${escaped}\\b`).test(text);
  }
  return text.includes(word);
}

function calcKeywordScore(text) {
  const hits = [];
  let total = 0;

  for (const { word, score } of SCORE_KEYWORDS) {
    if (wordMatch(text, word)) {
      hits.push(word);
      total += score;
    }
  }

  return { score: total, keywordHits: hits };
}

function detectCategory(text) {
  const scores = {};

  for (const [category, words] of Object.entries(CATEGORY_KEYWORDS)) {
    const hits = words.filter((w) => wordMatch(text, w));
    if (hits.length > 0) {
      scores[category] = { count: hits.length, hits };
    }
  }

  // "bim" と AI関連キーワードが別々に含まれる場合も BIM_AI として検出
  if (!scores["BIM_AI"] && detectBimAi(text)) {
    const bimAiHits = ["bim", "ai"].filter((w) => wordMatch(text, w));
    scores["BIM_AI"] = { count: bimAiHits.length, hits: bimAiHits };
  }

  if (Object.keys(scores).length === 0) {
    return { category: "OTHER", categoryHits: [] };
  }

  // CATEGORY_ORDERの優先順位を尊重して採用
  // 具体的なカテゴリ（REVIT, ARCHICADなど）が汎用カテゴリ（BIM_ECOSYSTEM）より常に優先される
  let best = null;
  for (const cat of CATEGORY_ORDER) {
    if (scores[cat]) {
      best = cat;
      break;
    }
  }

  return {
    category:      best || "OTHER",
    categoryHits:  scores[best]?.hits || [],
    allCategories: Object.keys(scores),
  };
}

function calcFreshnessScore(pubDate) {
  if (!pubDate) return 0;

  const pub = new Date(pubDate);
  if (isNaN(pub.getTime())) return 0;

  const diffMs   = Date.now() - pub.getTime();
  const diffHours = diffMs / (1000 * 60 * 60);

  if (diffHours <= 24)  return 3;
  if (diffHours <= 72)  return 2;
  if (diffHours <= 168) return 1;  // 7日以内
  return 0;
}

// ─────────────────────────────────────────────────────────────
// メイン処理
// ─────────────────────────────────────────────────────────────

function scoreArticle(article) {
  const { score: keywordScore, keywordHits } = calcKeywordScore(getScoringText(article));
  const { category, categoryHits, allCategories } = detectCategory(getCategoryText(article));
  const sourceScore    = getSourceTrust(article.source);
  const freshnessScore = calcFreshnessScore(article.pubDate);

  // relevanceScore: 記事そのものの価値。時間が経っても減らない。
  // score:          掲載順の並べ替え用。新しさのボーナスを含む。
  //
  // 以前は freshness 込みの score だけで採否を決めていたため、
  // 7日で freshness が 0 に落ちた瞬間に良質な記事が閾値割れして
  // 二度と拾われなくなり、候補が滞留したまま更新が止まっていた。
  return {
    ...article,
    category,
    categoryHits,
    allCategories,
    keywordHits,
    sourceScore,
    relevanceScore: keywordScore + sourceScore,
    score:          keywordScore + sourceScore + freshnessScore,
    freshnessScore,
  };
}

function scoreNews(articles, weights = {}) {
  return articles
    .map(scoreArticle)
    .map((a) => {
      const w = weights[a.category] ?? 1.0;
      const round = (n) => Math.round(n * w * 100) / 100;
      return { ...a, score: round(a.score), relevanceScore: round(a.relevanceScore) };
    })
    .sort((a, b) => b.score - a.score);
}

// 製品カテゴリと、再分類で使う主要キーワード（短く一意なもの）
const PRODUCT_CATEGORY_PRIMARY = {
  REVIT: "revit",
  ARCHICAD: "archicad",
  GLOOBE: "gloobe",
};

// 「弱い」現状カテゴリ: 日本語本文に明確な製品記述があれば上書き候補とする
const WEAK_CURRENT_CATEGORIES = new Set(["BIM_ECOSYSTEM", "OTHER", "AI_DX"]);

const MIN_PRODUCT_MENTIONS = 3;

/**
 * 日本語要約(bodyJa/titleJa)を使って誤分類を是正する。
 *
 * 英語タイトル・要約・ソース名ではキーワードが拾えないが翻訳された本文に
 * 特定の製品名（Revit、Archicad、GLOOBE）が頻繁に登場するケースを救済する。
 *
 * 保守的な条件：
 *   1. 現状カテゴリがBIM_ECOSYSTEM / OTHER / AI_DX のいずれか（汎用）
 *   2. 日本語本文に特定製品名が MIN_PRODUCT_MENTIONS 回以上出現
 *   3. 競合製品名（他のPRODUCT_CATEGORY_PRIMARY）がその半分以下
 */
function refineCategory(article) {
  if (!article) return article;
  if (!WEAK_CURRENT_CATEGORIES.has(article.category || "OTHER")) return article;

  const extra = `${article.titleJa || ""} ${article.bodyJa || ""}`;
  if (!extra.trim()) return article;
  const extraLower = extra.toLowerCase();

  const counts = {};
  for (const [cat, word] of Object.entries(PRODUCT_CATEGORY_PRIMARY)) {
    const regex = new RegExp(`\\b${word}\\b`, "g");
    counts[cat] = (extraLower.match(regex) || []).length;
  }

  let bestCat = null;
  let bestCount = 0;
  for (const [cat, n] of Object.entries(counts)) {
    if (n > bestCount) { bestCount = n; bestCat = cat; }
  }
  if (!bestCat || bestCount < MIN_PRODUCT_MENTIONS) return article;

  const competitorMax = Math.max(
    0,
    ...Object.entries(counts).filter(([c]) => c !== bestCat).map(([, n]) => n)
  );
  if (competitorMax * 2 > bestCount) return article;

  return {
    ...article,
    category: bestCat,
    categoryHits: [...new Set([...(article.categoryHits || []), PRODUCT_CATEGORY_PRIMARY[bestCat]])],
    allCategories: Array.from(new Set([...(article.allCategories || []), bestCat])),
  };
}

function refineCategories(articles) {
  return articles.map(refineCategory);
}

module.exports = { scoreNews, scoreArticle, refineCategory, refineCategories, SOURCE_TRUST };
