/**
 * selection.js
 * 翻訳・公開する候補の並び順を決める（純粋関数のみ）。
 *
 * 以前は pubDate 降順で翻訳枠を埋めていたため、「最も価値ある記事」ではなく
 * 「最も新しい記事」が選ばれ、掲載の約6割が AEC Magazine に偏っていた
 * （2026-12-12 時点で 249件中148件）。
 *
 * ここでは
 *   1. 記事の価値（relevanceScore）を鮮度で減衰させた rankScore で並べ、
 *   2. 1回の実行で同じ配信元から取る件数に上限を設ける。
 * 上限で溢れた候補は後ろに回すだけで捨てない（候補が少ない回の補充に使う）。
 */

const DAY_MS = 24 * 60 * 60 * 1000;

// 価値を鮮度で減衰させる期間。60日で下限まで落ちる。
const DECAY_DAYS = 60;
// 古い記事でも価値の3割は残す（ネタが無い回の補充候補として）。
const MIN_FRESHNESS_FACTOR = 0.3;
// 1回の実行で同じ配信元から翻訳枠に入れる最大件数。
const MAX_PER_SOURCE_PER_RUN = 2;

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

/**
 * 候補を「価値×鮮度」順に並べ、配信元ごとの上限を守った順序で返す。
 * 上限を超えた候補は末尾に回す（元の順位は保つ）。
 *
 * @param {Array<object>} candidates
 * @param {{ now?: number, perSource?: number }} [options]
 * @returns {Array<object>} 新しい配列（入力は変更しない）
 */
function buildSummarizeQueue(candidates, { now = Date.now(), perSource = MAX_PER_SOURCE_PER_RUN } = {}) {
  const ranked = candidates
    .map((article, index) => ({ article, index, rank: rankScore(article, now) }))
    .sort((a, b) => b.rank - a.rank || a.index - b.index)
    .map(({ article }) => article);

  const perSourceCount = new Map();
  const primary = [];
  const overflow = [];
  for (const article of ranked) {
    const source = (article.source || "").trim();
    const count = perSourceCount.get(source) || 0;
    if (count < perSource) {
      perSourceCount.set(source, count + 1);
      primary.push(article);
    } else {
      overflow.push(article);
    }
  }
  return [...primary, ...overflow];
}

module.exports = {
  buildSummarizeQueue,
  rankScore,
  freshnessFactor,
  MAX_PER_SOURCE_PER_RUN,
};
