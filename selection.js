/**
 * selection.js
 * 翻訳・公開する候補の並び順と、候補に残すかどうかを決める（純粋関数のみ）。
 *
 * 2026-12-12: 新しい順 → 「価値×鮮度」順 + 配信元ごとの上限2件に変更。
 * 2026-12-17: それでも AEC Magazine に偏り、公開0件が続いたため次を追加。
 *   - 上限を超えた候補は補充にも使わない（以前は末尾に回り、枠が余ると復活していた）
 *   - 直近の掲載に占める割合が高い配信元は、1回1件に絞る
 *   - 落選した記事を記録し、同じ記事が毎回翻訳枠を使い続けるのを止める
 */

const DAY_MS = 24 * 60 * 60 * 1000;

// 価値を鮮度で減衰させる期間。60日で下限まで落ちる。
const DECAY_DAYS = 60;
// 古い記事でも価値の3割は残す（ネタが無い回の候補として）。
const MIN_FRESHNESS_FACTOR = 0.3;
// 1回の実行で同じ配信元から翻訳枠に入れる最大件数。
const MAX_PER_SOURCE_PER_RUN = 2;
// 直近の掲載を独占している配信元の上限。
const MAX_PER_DOMINANT_SOURCE = 1;
// 直近 RECENT_WINDOW 件のうち、この割合を超えたら「独占」とみなす。
const RECENT_WINDOW = 30;
const DOMINANT_SHARE = 0.3;
// 品質・ファクトチェックで落ちた記事に挑戦する最大回数。
const MAX_ATTEMPTS = 2;
// 検証不能（API障害・応答の崩れ）が続く記事の上限。記事のせいとは限らないので多めに待つ。
const MAX_UNVERIFIED = 4;
// 記録の保持日数。候補になるのは発行90日以内なので、それより長く持てば十分。
const HISTORY_DAYS = 120;

/**
 * 鮮度係数（1.0 → MIN_FRESHNESS_FACTOR）。発行日不明は新着扱い。
 * @param {string} pubDate
 * @param {number} now - 基準時刻（ms）
 * @returns {number}
 */
function freshnessFactor(pubDate, now) {
  const t = pubDate ? new Date(pubDate).getTime() : NaN;
  if (Number.isNaN(t)) return 1;
  const ageDays = Math.max(0, (now - t) / DAY_MS);
  return Math.max(MIN_FRESHNESS_FACTOR, 1 - ageDays / DECAY_DAYS);
}

/**
 * @param {{ relevanceScore?: number, score?: number, pubDate?: string }} article
 * @param {number} now
 * @returns {number}
 */
function rankScore(article, now) {
  const relevance = article.relevanceScore ?? article.score ?? 0;
  return relevance * freshnessFactor(article.pubDate, now);
}

function sourceOf(article) {
  return (article.source || "").trim();
}

/**
 * 直近の掲載で DOMINANT_SHARE を超えている配信元を返す。
 * @param {Array<{ source?: string, pubDate?: string }>} posts - 公開済み記事
 * @returns {string[]}
 */
function findDominantSources(posts) {
  const recent = [...posts]
    .sort((a, b) => new Date(b.pubDate || 0) - new Date(a.pubDate || 0))
    .slice(0, RECENT_WINDOW);
  // 立ち上げ直後など母数が少ないときは、割合に意味が無いので判定しない
  if (recent.length < RECENT_WINDOW) return [];
  const counts = new Map();
  for (const post of recent) counts.set(sourceOf(post), (counts.get(sourceOf(post)) || 0) + 1);
  return [...counts].filter(([, n]) => n / recent.length > DOMINANT_SHARE).map(([source]) => source);
}

/**
 * 候補を「価値×鮮度」順に並べ、配信元ごとの上限で今回扱う分と見送る分に分ける。
 * deferred は今回翻訳しない。公開済みにはならないので次回の候補に残る。
 *
 * @param {Array<object>} candidates
 * @param {{ now?: number, perSource?: number, recentPosts?: Array<object>,
 *   isSameStory?: (a: object, b: object) => boolean }} [options] - isSameStory は storyMatch.js の判定関数
 * @returns {{ primary: object[], deferred: object[], dominantSources: string[] }}
 */
function planSelection(candidates, {
  now = Date.now(),
  perSource = MAX_PER_SOURCE_PER_RUN,
  recentPosts = [],
  isSameStory = () => false,
} = {}) {
  const dominantSources = findDominantSources(recentPosts);
  const capOf = (source) => (dominantSources.includes(source) ? Math.min(MAX_PER_DOMINANT_SOURCE, perSource) : perSource);

  const ranked = candidates
    .map((article, index) => ({ article, index, rank: rankScore(article, now) }))
    .sort((a, b) => b.rank - a.rank || a.index - b.index)
    .map(({ article }) => article);

  const taken = new Map();
  const primary = [];
  const deferred = [];
  for (const article of ranked) {
    const source = sourceOf(article);
    const count = taken.get(source) || 0;
    const duplicated = primary.some((chosen) => isSameStory(article, chosen));
    if (count < capOf(source) && !duplicated) {
      taken.set(source, count + 1);
      primary.push(article);
    } else {
      deferred.push(article);
    }
  }
  return { primary, deferred, dominantSources };
}

/**
 * 記録のキー。国交省のように複数の更新が同じURLを共有する配信元があるため、
 * URLだけだと1件の落選で以後の更新まで候補から消える。タイトルも含める。
 * @param {{ link?: string, title?: string }} article
 * @returns {string}
 */
function historyKey(article) {
  return `${(article.link || "").trim().toLowerCase()}|${(article.title || "").trim()}`;
}

/**
 * これ以上翻訳枠を使わない記事か。
 * @param {object} article
 * @param {Record<string, { outcome: string, attempts: number }>} history
 * @returns {boolean}
 */
function isExhausted(article, history) {
  const entry = history[historyKey(article)];
  if (!entry) return false;
  return (
    entry.outcome === "irrelevant" ||
    (entry.attempts || 0) >= MAX_ATTEMPTS ||
    (entry.unverified || 0) >= MAX_UNVERIFIED
  );
}

/**
 * 今回の落選を記録に加えた新しい履歴を返す。
 * api_error は記事のせいではないので数えない。UNVERIFIED は落選と分けて数える。
 *
 * @param {Record<string, object>} history
 * @param {{ summarized: object[], blocked: object[], now?: number }} result
 * @returns {Record<string, { outcome: string, attempts: number, unverified?: number, lastTriedAt: string }>}
 */
function updateHistory(history, { summarized, blocked, now = Date.now() }) {
  const failures = [
    ...summarized
      .filter((a) => a.relevant === false && a.rejectReason && a.rejectReason !== "api_error")
      .map((a) => [historyKey(a), a.rejectReason]),
    ...blocked
      .filter((a) => ["HIGH", "UNVERIFIED"].includes(a.hallucinationRisk?.score))
      .map((a) => [historyKey(a), a.hallucinationRisk.score === "HIGH" ? "factcheck" : "unverified"]),
  ];
  const kept = Object.entries(history).filter(
    ([, entry]) => now - new Date(entry.lastTriedAt).getTime() <= HISTORY_DAYS * DAY_MS
  );
  const added = failures.map(([key, outcome]) => {
    const before = history[key] || {};
    const counter = outcome === "unverified" ? "unverified" : "attempts";
    return [
      key,
      { attempts: 0, ...before, outcome, [counter]: (before[counter] || 0) + 1, lastTriedAt: new Date(now).toISOString() },
    ];
  });
  return Object.fromEntries([...kept, ...added]);
}

module.exports = {
  planSelection,
  findDominantSources,
  isExhausted,
  updateHistory,
  historyKey,
  rankScore,
  freshnessFactor,
  MAX_PER_SOURCE_PER_RUN,
  MAX_ATTEMPTS,
};
