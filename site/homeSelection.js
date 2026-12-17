'use strict';

/**
 * トップページ1ページ目の記事の並びを決める（純粋関数）。
 *
 * 新しい順のままだと、掲載の多い1媒体がトップを占めてしまう
 * （2026-12-17 時点で先頭13件中8件が AEC Magazine）。1ページ目だけ配信元ごとの
 * 上限を設け、外れた記事は2ページ目以降に新しい順で残す。
 */

// 1ページ目に同じ配信元を載せる割合の上限
const MAX_SOURCE_SHARE = 0.4;

/**
 * @param {Array<{ source?: string }>} posts - 新しい順に並んだ全記事
 * @param {number} firstPageSize - ヒーローを含む1ページ目の件数
 * @returns {object[]} 先頭 firstPageSize 件が1ページ目。全記事を重複なく含む
 */
function arrangeForHome(posts, firstPageSize) {
  const maxPerSource = Math.floor(firstPageSize * MAX_SOURCE_SHARE);
  const counts = new Map();
  const picked = new Set();

  for (const post of posts) {
    if (picked.size >= firstPageSize) break;
    const source = (post.source || '').trim();
    const count = counts.get(source) || 0;
    if (count >= maxPerSource) continue;
    counts.set(source, count + 1);
    picked.add(post);
  }
  // 他の配信元が足りないときは、上限を超えても新しい順で埋める
  for (const post of posts) {
    if (picked.size >= firstPageSize) break;
    picked.add(post);
  }

  return [...posts.filter((p) => picked.has(p)), ...posts.filter((p) => !picked.has(p))];
}

module.exports = { arrangeForHome, MAX_SOURCE_SHARE };
