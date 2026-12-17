/**
 * news.js
 * Main news pipeline for AEC News Japan.
 *
 * Flow:
 *   fetch RSS/raw -> dedupe -> score -> summarize -> quality check
 *   -> generate site post candidates -> save data artifacts
 *
 * Auto-posting to X is intentionally disabled.
 */

const fs = require("fs");
const path = require("path");
const Parser = require("rss-parser");

const feeds = require("./feeds.js");
const { scrapeJapaneseSources } = require("./scraper.js");
const { normalizeArticles } = require("./normalizeNews.js");
const { dedupeNews } = require("./dedupeNews.js");
const { scoreNews, refineCategories } = require("./scoreNews.js");
const { planSelection, isExhausted, updateHistory } = require("./selection.js");
const { createStoryComparer } = require("./storyMatch.js");
const { generatePosts } = require("./generatePost.js");
const { applyAffiliateLinks } = require("./affiliateLinks.js");
const { postArticles } = require("./postToX.js");
const { summarizeArticles, reviseFlaggedArticle } = require("./summarize.js");
const { recordPost } = require("./analytics.js");
const { checkArticles } = require("./hallucination-checker.js");

const DATA_DIR = path.join(__dirname, "data");
const MIN_SCORE_SELECTED = 6;

// 更新ペース: 3日おきの実行で最大5件。最低ラインは1件。
// ネタがある回は5件まで出す。無い回は1〜2件でよく、無理に埋めない。
// 翻訳は上限+1件ぶん回す。relevance判定やハルシネーションチェックで
// 落ちる分を見込んだ予備枠。
const MAX_NEW_POSTS_PER_RUN = 5;
const SUMMARIZE_LIMIT = MAX_NEW_POSTS_PER_RUN + 1;
const TOP_DISPLAY_COUNT = 10;
const ENABLE_X_AUTO_POST = false;

// 配信元によって通る UA が割れる。
//   - Autodesk AEC Blog / Graphisoft: UA無しだと 403（ブラウザUAが必要）
//   - buildingSMART International:    ブラウザUAだと 403（UA無しが必要）
// どちらか一方に固定すると必ずどこかが恒常的に0件になるため、
// ブラウザUA → UA無し の順で試すフォールバック方式にする。
const FEED_USER_AGENT =
  "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 " +
  "(KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36";

// 取得は fetchFeedText が行うので、パーサは解析専用。
const FEED_PARSER = new Parser({ timeout: 12000 });

/**
 * Merge freshly fetched posts with the existing posts.json to avoid losing
 * articles that have aged out of RSS feeds.
 *
 * @param {Array} freshPosts - Posts generated from the current pipeline run.
 * @param {string} existingPostsPath - Absolute path to the on-disk posts.json.
 * @returns {Array} Merged array: fresh posts first, then preserved historical ones.
 */
// 壊れた記事レコードの判定: titleJa空 & bodyJa空 のものは過去ログ汚染とみなして除外する。
// 翻訳途中で失敗したRSS残骸や、retroactiveJaが回り切らなかった records が
// thin contentとしてSEO・AdSense審査に悪影響を与えるのを防ぐ。
function isBrokenRecord(post) {
  const title = (post.titleJa || "").trim();
  const body = (post.bodyJa || "").trim();
  return (!title || title === "undefined") && body.length < 100;
}

// RSSにはナビゲーションや申込フォーム等の非記事ページが混入する
// （例: 「問い合わせ完了」「価格表（2022年第2四半期）」「当サイトについて」）。
// ソース信頼度で加点する以上、こうしたページが翻訳枠を食わないよう先に落とす。
const NON_ARTICLE_TITLE_PATTERNS = [
  /^(問い合わせ|お問い合わせ|お問合せ)/,
  /^(当サイト|このサイト)について/,
  /^価格表/,
  /^保護中[:：]/,
  /(メールフォーム|登録フォーム|申込フォーム)$/,
  /メルマガ/,
  /^(プライバシーポリシー|利用規約|会社概要|サイトマップ)/,
  // 雑誌の号告知（例: "AEC Magazine November / December 2026"）。記事ではない。
  /^AEC Magazine\s+[A-Za-z]+(\s*\/\s*[A-Za-z]+)?\s+\d{4}$/i,
];

/**
 * 日本語タイトルと本文が生成済みか。公開してよい最低条件。
 * @param {{ titleJa?: string, bodyJa?: string }} article
 * @returns {boolean}
 */
function isTranslated(article) {
  return Boolean((article.titleJa || "").trim() && (article.bodyJa || "").trim());
}

/**
 * 元記事テキストを取り除いたコピーを返す。sourceText はファクトチェック専用で、
 * 第三者の著作物を公開リポジトリ（data/）に残さないため保存前に必ず落とす。
 * @param {object} article
 * @returns {object}
 */
function withoutSourceText(article) {
  const { sourceText, ...rest } = article;
  return rest;
}

function isNonArticle(article) {
  const title = (article.title || "").trim();
  if (!title) return true;
  return NON_ARTICLE_TITLE_PATTERNS.some((re) => re.test(title));
}

/**
 * 公開済み記事のリンク集合を返す。選抜時に既出記事を弾くために使う。
 *
 * @param {string} existingPostsPath - posts.json の絶対パス
 * @returns {Set<string>} 正規化済みリンクの集合
 */
function loadPublishedLinks(existingPostsPath) {
  if (!fs.existsSync(existingPostsPath)) return new Set();
  try {
    const posts = JSON.parse(fs.readFileSync(existingPostsPath, "utf8"));
    return new Set(posts.map((p) => (p.link || "").trim().toLowerCase()).filter(Boolean));
  } catch {
    return new Set();
  }
}

function readJsonOr(filename, fallback) {
  const filePath = path.join(DATA_DIR, filename);
  if (!fs.existsSync(filePath)) return fallback;
  try {
    return JSON.parse(fs.readFileSync(filePath, "utf8"));
  } catch (err) {
    console.error(`[data] ${filename} を読めないため既定値で続行: ${err.message}`);
    return fallback;
  }
}

/**
 * ファクトチェック。HIGH になった記事は、指摘を反映して1回だけ書き直し、
 * もう一度同じ検証にかける。判定基準は緩めない（再検証でも HIGH なら公開しない）。
 * @param {object[]} articles
 * @param {{ check?: Function, revise?: Function }} [options] - テスト用の差し替え
 * @returns {Promise<{ passed: object[], blocked: object[] }>}
 */
async function checkWithRevision(articles, { check = checkArticles, revise = reviseFlaggedArticle } = {}) {
  const first = await check(articles);
  const revised = new Map();
  for (const article of first.blocked.filter((a) => a.hallucinationRisk.score === "HIGH")) {
    const next = await revise(article);
    if (next) revised.set(article.link, next);
  }
  if (revised.size === 0) return first;

  console.log(`\n[hallucination-check] ${revised.size}件を書き直して再検証`);
  const second = await check([...revised.values()]);
  const byLink = new Map([...first.passed, ...second.passed].map((a) => [a.link, a]));
  return {
    // 優先度順（入力の並び）を保つ
    passed: articles.map((a) => byLink.get(a.link)).filter(Boolean),
    blocked: [
      ...first.blocked.filter((a) => !revised.has(a.link)),
      ...second.blocked,
    ],
  };
}

function mergeWithExistingPosts(freshPosts, existingPostsPath) {
  let existingPosts = [];
  if (fs.existsSync(existingPostsPath)) {
    try {
      existingPosts = JSON.parse(fs.readFileSync(existingPostsPath, "utf8"));
    } catch { /* ignore parse errors */ }
  }

  // 過去ログから壊れた records を自己修復で除去
  const beforeCleanup = existingPosts.length;
  existingPosts = existingPosts.filter((p) => !isBrokenRecord(p));
  const removedBroken = beforeCleanup - existingPosts.length;
  if (removedBroken > 0) {
    console.log(`[self-heal] Removed ${removedBroken} broken record(s) from existing posts`);
  }

  // Build a lookup of existing posts by link for quick access
  const existingByLink = new Map(
    existingPosts.map((p) => [(p.link || "").trim().toLowerCase(), p])
  );

  // For fresh posts missing titleJa/bodyJa, inherit from the existing version if available.
  // This prevents re-fetched RSS articles from losing their previously generated translations.
  const enrichedFresh = freshPosts.map((p) => {
    const key = (p.link || "").trim().toLowerCase();
    const existing = existingByLink.get(key);
    if (!existing) return p;
    return {
      ...p,
      titleJa: p.titleJa && p.titleJa.trim() ? p.titleJa : (existing.titleJa || ""),
      bodyJa:  p.bodyJa  && p.bodyJa.trim()  ? p.bodyJa  : (existing.bodyJa  || ""),
    };
  });

  const freshLinks = new Set(enrichedFresh.map((p) => (p.link || "").trim().toLowerCase()));

  // 過去記事は期限で消さない（恒久アーカイブ）。
  // 以前は180日を超えた記事を posts.json から落としていたが、generateSite.js が
  // posts.json に無いページを posts/ から削除するため、公開済みURLが404化して
  // 被リンク・検索流入・回遊導線を失っていた（2026-07-22 に実害を確認）。
  // メディアとして過去記事はストック資産なので、重複リンク以外は全件維持する。
  const preserved = existingPosts.filter(
    (p) => !freshLinks.has((p.link || "").trim().toLowerCase())
  );

  return [...enrichedFresh, ...preserved];
}

function ensureDataDir() {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
}

function saveJson(filename, data) {
  const filePath = path.join(DATA_DIR, filename);
  fs.writeFileSync(filePath, JSON.stringify(data, null, 2), "utf8");
}

/**
 * フィード本文を自前で取得する。
 *
 * rss-parser の内蔵HTTPは一部サイト（Autodesk等）で403になるが、
 * 同じURL・同じUAでも fetch なら200で取れる。取得と解析を分離して、
 * ライブラリのHTTP層の癖に供給を左右されないようにする。
 *
 * @param {string} url
 * @param {boolean} withUserAgent - ブラウザUAを送るか
 * @returns {Promise<string>} フィードのXML文字列
 */
async function fetchFeedText(url, withUserAgent) {
  const headers = { Accept: "application/rss+xml, application/xml, text/xml, */*" };
  if (withUserAgent) headers["User-Agent"] = FEED_USER_AGENT;

  const res = await fetch(url, { headers, redirect: "follow" });
  if (!res.ok) throw new Error(`Status code ${res.status}`);
  return res.text();
}

async function fetchFeed(feed) {
  let lastError = "unknown error";

  // UAあり / UAなし の両方を試す。
  // Autodesk等はUA必須、buildingSMART等は逆にUAがあると弾かれる。
  for (const withUserAgent of [true, false]) {
    try {
      const xml = await fetchFeedText(feed.url, withUserAgent);
      const result = await FEED_PARSER.parseString(xml);
      const articles = normalizeArticles(result.items || [], feed.name);
      return { ok: true, feed: feed.name, articles };
    } catch (err) {
      lastError = err.message;
    }
  }

  return { ok: false, feed: feed.name, error: lastError };
}

async function fetchAllFeeds() {
  const results = await Promise.all(feeds.map(fetchFeed));
  const succeeded = results.filter((r) => r.ok);
  const failed = results.filter((r) => !r.ok);
  const raw = succeeded.flatMap((r) => r.articles);
  return { succeeded, failed, raw };
}

function printSummary({ succeeded, failed, raw, deduped, selected }) {
  console.log("=".repeat(60));
  console.log("News Pipeline Summary");
  console.log(`  Feed success count : ${succeeded.length}`);
  console.log(`  Feed failure count : ${failed.length}`);
  console.log(`  Raw article count  : ${raw.length}`);
  console.log(`  Deduped count      : ${deduped.length}`);
  console.log(`  Selected count     : ${selected.length}`);
  console.log("=".repeat(60));

  if (failed.length > 0) {
    console.log("\nFailed feeds:");
    failed.forEach((f) => console.log(`  - ${f.feed} (${f.error})`));
  }
}

function printTopArticles(articles) {
  const top = articles.slice(0, TOP_DISPLAY_COUNT);

  if (top.length === 0) {
    console.log("\nNo selected articles were found.");
    return;
  }

  console.log(`\nTop ${top.length} selected articles\n`);

  top.forEach((article, i) => {
    const hits = Array.isArray(article.keywordHits)
      ? article.keywordHits.slice(0, 5).join(", ")
      : "";
    console.log(`${i + 1}. [${article.category}] [score:${article.score}] ${article.title}`);
    console.log(`   Source : ${article.source}`);
    console.log(`   Date   : ${article.pubDate || "unknown"}`);
    console.log(`   URL    : ${article.link}`);
    console.log(`   Hits   : ${hits || "none"}`);
    console.log("");
  });
}

function printPosts(articles) {
  const top = articles.slice(0, 5);
  if (top.length === 0) return;

  console.log("\nGenerated post candidates\n");
  top.forEach((article, i) => {
    console.log(`----- ${i + 1} -----`);
    console.log(article.postText);
    console.log("");
  });
}

async function maybeAutoPost(posts) {
  if (!ENABLE_X_AUTO_POST) {
    console.log("\n[X] Auto-posting is disabled. Generated candidate copy only.");
    return { posted: 0, skipped: 0, results: [] };
  }

  const dryRun = process.env.DRY_RUN !== "false";
  const analyticsFile = path.join(DATA_DIR, "analytics.json");
  const analyticsData = fs.existsSync(analyticsFile)
    ? JSON.parse(fs.readFileSync(analyticsFile, "utf8"))
    : { posts: [] };

  const postedLinks = new Set(
    analyticsData.posts
      .filter((p) => p.success && !p.dryRun)
      .map((p) => p.link)
  );

  const approvedPosts = posts.filter((p) => !postedLinks.has(p.link));

  if (approvedPosts.length === 0) {
    console.log("\n[X] No new articles approved for posting.");
    return { posted: 0, skipped: 0, results: [] };
  }

  console.log(
    `\n[X] Ready to post ${approvedPosts.length} article(s). Skipped duplicates: ${posts.length - approvedPosts.length}`
  );

  const postResult = await postArticles(approvedPosts, { dryRun, limit: 1 });

  postResult.results.forEach((result, i) => {
    if (approvedPosts[i]) {
      recordPost(approvedPosts[i], { ...result, dryRun });
    }
  });

  return postResult;
}

async function main() {
  console.log("\nStarting BIM/AEC news pipeline...\n");

  ensureDataDir();

  const { succeeded, failed, raw: rssRaw } = await fetchAllFeeds();

  let scraped = [];
  try {
    scraped = await scrapeJapaneseSources();
    console.log(`[scraper] fetched ${scraped.length} item(s) from Japanese sources`);
  } catch (err) {
    console.error(`[scraper] failed: ${err.message}`);
  }

  const raw = [...rssRaw, ...scraped];
  saveJson("raw_news.json", raw);

  const deduped = dedupeNews(raw);
  saveJson("deduped_news.json", deduped);

  // カテゴリ重みは使わない（全カテゴリ1.0）。autopilot.js の重みは停止済みのX投稿記録
  // 9件から算出されたまま凍結しており、BIM_ECOSYSTEM を0.9倍して閾値で落としていた。
  const scored = scoreNews(deduped);
  saveJson("scored_news.json", scored);

  // 公開済みの記事は候補から外す。
  // これが無いと、既に出した記事が毎回また選抜・再翻訳され、
  // タイトルと日付が上書きされて延々とトップに居座り続ける。
  const publishedLinks = loadPublishedLinks(path.join(DATA_DIR, "posts.json"));
  const publishedPosts = readJsonOr("posts.json", []);
  const history = readJsonOr("selection_history.json", {});
  const isSameStory = createStoryComparer([...publishedPosts, ...scored]);

  // 採否は relevanceScore（記事そのものの価値・時間で減らない）で判定する。
  // score は freshness を含むので並べ替え専用。
  const selected = scored.filter((a) => {
    if (publishedLinks.has((a.link || "").trim().toLowerCase())) return false;
    if (isNonArticle(a)) return false;
    // 無関係と判定済み・何度も落ちた記事に、毎回翻訳枠を使わない
    if (isExhausted(a, history)) return false;
    if ((a.relevanceScore ?? a.score) < MIN_SCORE_SELECTED) return false;
    // 別媒体ですでに掲載した出来事は出さない
    const sameStory = publishedPosts.find((p) => isSameStory(a, p));
    if (sameStory) {
      console.log(`[same-story] 掲載済みのため除外: ${a.title.slice(0, 60)} = ${sameStory.title.slice(0, 60)}`);
      return false;
    }
    if (!a.pubDate) return true;
    const ageDays = (Date.now() - new Date(a.pubDate).getTime()) / (1000 * 60 * 60 * 24);
    return ageDays <= 90;
  });
  saveJson("selected_posts.json", selected);

  // 翻訳枠には「価値×鮮度」の高い順に、配信元ごとの上限を守って入れる（selection.js）。
  // 以前の pubDate 降順では最も新しい記事が選ばれ、価値の高い記事や
  // 日本の一次情報が後回しになっていた。
  // selected_posts.json は score 順のまま保存して下流デバッグの可読性を保つ。
  // 上限を超えた分（deferred）は、枠が余っても今回は翻訳しない。
  const { primary, deferred, dominantSources } = planSelection(selected, {
    recentPosts: publishedPosts,
    isSameStory,
  });
  if (dominantSources.length > 0) {
    console.log(`[selection] 直近の掲載が偏っているため1件に制限: ${dominantSources.join(", ")}`);
  }
  const summarizedRaw = await summarizeArticles([...primary, ...deferred], {
    limit: Math.min(SUMMARIZE_LIMIT, primary.length),
  });
  // 日本語本文を含めてカテゴリを再判定（英語要約では拾えないRevit等を救済）
  const summarized = refineCategories(summarizedRaw);
  saveJson("summarized_news.json", summarized.map(withoutSourceText));

  const irrelevant = summarized.filter((a) => a.relevant === false);
  if (irrelevant.length > 0) {
    console.log(`\n[relevance] blocked ${irrelevant.length} article(s)`);
    irrelevant.forEach((a) => console.log(`  - ${(a.title || "").slice(0, 60)}`));
  }

  // 翻訳枠（SUMMARIZE_LIMIT）の外にある記事は relevant:true・本文空のまま返ってくる。
  // ここで弾かないと、枠内の記事が relevance/品質判定で落ちた回に
  // 未翻訳の英語記事が公開枠を埋めてしまう（APIキー未設定時は全件が未翻訳で出る）。
  // 未翻訳記事は公開済みリンクに入らないので、次回以降の候補にそのまま残る。
  const relevant = summarized.filter((a) => a.relevant !== false && isTranslated(a));
  const { passed, blocked } = await checkWithRevision(relevant);

  if (blocked.length > 0) {
    console.log(`\n[hallucination-check] blocked ${blocked.length} article(s)`);
    blocked.forEach((a) => console.log(`  - ${(a.title || "").slice(0, 60)}`));
  }
  // 公開見送りの記録。healthCheck.js が読んで Telegram 通知に載せる（毎回上書き）。
  saveJson("factcheck_blocked.json", blocked.map((a) => ({
    title: a.title,
    titleJa: a.titleJa,
    link: a.link,
    score: a.hallucinationRisk?.score,
    reason: a.hallucinationRisk?.reason,
    flags: (a.hallucinationRisk?.flags || []).slice(0, 5),
  })));

  saveJson("selection_history.json", updateHistory(history, { summarized, blocked }));

  // 1回の実行で公開するのは MAX_NEW_POSTS_PER_RUN 件まで。
  // 翻訳枠は「価値×鮮度」順なので、残るのは常に優先度の高い記事。
  const publishing = passed.slice(0, MAX_NEW_POSTS_PER_RUN);
  if (passed.length > publishing.length) {
    console.log(
      `\n[pace] ${passed.length}件中 ${publishing.length}件を公開（残りは次回以降の候補に戻す）`
    );
  }

  // 発行日が取れなかった記事は、公開するこの瞬間の日付で確定させる。
  // 選抜段階で公開済みリンクを弾いているので、ここを通るのは一度きり。
  // 以降この日付は変わらず、記事が毎回トップに戻ることもない。
  const publishedAt = new Date().toISOString();
  const dated = publishing
    .map(withoutSourceText)
    .map((a) => (a.pubDate ? a : { ...a, pubDate: publishedAt }));

  const freshPosts = applyAffiliateLinks(generatePosts(dated));

  // Merge with existing posts.json to preserve articles that aged out of RSS feeds
  // 過去記事も日本語本文を含めてカテゴリを再判定（誤分類の是正）
  const posts = refineCategories(mergeWithExistingPosts(freshPosts, path.join(DATA_DIR, "posts.json")));
  saveJson("posts.json", posts);

  const postResult = await maybeAutoPost(posts);

  printSummary({ succeeded, failed, raw, deduped, selected });
  printTopArticles(selected);
  printPosts(posts);

  if (ENABLE_X_AUTO_POST) {
    const dryRun = process.env.DRY_RUN !== "false";
    console.log(
      `X posting: posted=${postResult.posted} skipped=${postResult.skipped} (${dryRun ? "dry-run" : "live"})`
    );
  } else {
    console.log("X posting: disabled");
  }

  console.log(`\nData directory: ${DATA_DIR}`);
  console.log("=".repeat(60));
}

module.exports = { isTranslated, isNonArticle, isBrokenRecord, withoutSourceText, checkWithRevision };

// require された時点でパイプラインが走ると data/*.json を意図せず上書きするため、
// 直接実行されたときだけ起動する。
if (require.main === module) {
  main()
    .then(() => process.exit(0))
    .catch((err) => {
      console.error("Pipeline failed:", err);
      process.exit(1);
    });
}
