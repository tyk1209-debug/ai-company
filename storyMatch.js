/**
 * storyMatch.js
 * 別媒体が報じた「同じ出来事」を、英語タイトルに共通する珍しい語で見分ける（純粋関数）。
 *
 * URL・タイトル完全一致の重複除去（dedupeNews.js）では、
 * 「Chaos acquires Finch…」と「Chaos buys Finch…」を別記事として扱ってしまう。
 * 日本語タイトルは単語に区切れないため対象外（従来どおり別記事として扱う）。
 */

const DAY_MS = 24 * 60 * 60 * 1000;
// 同じ出来事とみなす発行日の差
const WINDOW_DAYS = 21;
// 全タイトル中でこの件数以下にしか出ない語を「珍しい語」（固有名詞など）とみなす。
// 2026-12-17 の実データ（約700タイトル）で誤検出が出ない値に調整した。
const RARE_MAX_TITLES = 10;
const MIN_SHARED_RARE_WORDS = 2;

/**
 * @param {string} title
 * @returns {Set<string>} 4文字以上の英単語（小文字）
 */
function titleWords(title) {
  return new Set((title || "").toLowerCase().match(/[a-z][a-z0-9]{3,}/g) || []);
}

/**
 * 2つの記事が同じ出来事を扱っているかを判定する関数を作る。
 * @param {Array<{ title?: string }>} corpus - 語の珍しさを測る母集団
 * @returns {(a: object, b: object) => boolean}
 */
function createStoryComparer(corpus) {
  const frequency = new Map();
  for (const title of new Set(corpus.map((a) => a.title))) {
    for (const word of titleWords(title)) frequency.set(word, (frequency.get(word) || 0) + 1);
  }

  return (a, b) => {
    // 同じ媒体の続報は別記事として扱う
    if (a.source === b.source) return false;
    const gap = Math.abs(Date.parse(a.pubDate || "") - Date.parse(b.pubDate || ""));
    if (!(gap <= WINDOW_DAYS * DAY_MS)) return false; // 日付不明（NaN）も対象外
    const other = titleWords(b.title);
    const shared = [...titleWords(a.title)].filter(
      (w) => other.has(w) && (frequency.get(w) || 0) <= RARE_MAX_TITLES
    );
    return shared.length >= MIN_SHARED_RARE_WORDS;
  };
}

module.exports = { createStoryComparer };
