'use strict';

const { formatDate, excerpt, categoryLabel, escape } = require('../utils');
const { thumbStyle } = require('../visuals');

function tokenizeForRelated(text) {
  return String(text || '')
    .toLowerCase()
    .replace(/[^\p{L}\p{N}\s]/gu, ' ')
    .split(/\s+/)
    .filter((token) => token && token.length >= 2);
}

function buildArticleCards(items, base = '..') {
  if (!items || items.length === 0) return '';
  return items.map((p) => {
    const catKey = (p.category || 'OTHER').toUpperCase();
    const ts = thumbStyle(catKey, base, p);
    const snip = excerpt(p.bodyJa || p.postText || p.summary || '', 80);
    return `
      <article class="article-related-card">
        <div class="card-thumb" style="${ts}">
          <div class="card-thumb-badge"><span class="badge">${escape(categoryLabel(p.category))}</span></div>
        </div>
        <div class="card-body">
          <h3 class="card-title" style="font-size:0.95rem;">
            <a href="${base}/posts/${escape(p.slug)}.html">${escape(p.titleJa || p.title)}</a>
          </h3>
          <p class="card-excerpt">${escape(snip)}</p>
          <div class="card-footer">
            <div class="card-meta-info"><span>${escape(p.source || '')}</span><span class="card-meta-sep">·</span><span>${escape(formatDate(p.pubDate))}</span></div>
            <a class="card-read-more" href="${base}/posts/${escape(p.slug)}.html">続きを読む →</a>
          </div>
        </div>
      </article>`;
  }).join('');
}

// ---- article detail page ----------------------------------------------------

function buildRelatedArticles(post, allPosts, sectionTitle = '関連記事') {
  if (!allPosts || allPosts.length === 0) return '';
  const related = allPosts
    .filter((p) => p.slug !== post.slug && p.category === post.category)
    .slice(0, 3);
  if (related.length === 0) return '';
  return `
      <div class="article-related-group">
        <h2 class="section-title" style="margin-top:0;">${escape(sectionTitle)}</h2>
        <div class="article-related-grid">${buildArticleCards(related, '..')}</div>
      </div>`;
}

function buildContextualRelatedArticles(post, allPosts) {
  if (!allPosts || allPosts.length === 0) return '';
  const sourceTokens = new Set(tokenizeForRelated(`${post.titleJa || ''} ${post.title || ''} ${post.summary || ''}`));
  const scored = allPosts
    .filter((p) => p.slug !== post.slug)
    .map((p) => {
      const tokens = tokenizeForRelated(`${p.titleJa || ''} ${p.title || ''} ${p.summary || ''}`);
      let score = 0;
      for (const token of tokens) {
        if (sourceTokens.has(token)) score += 1;
      }
      if ((p.category || '').toUpperCase() === (post.category || '').toUpperCase()) score -= 3;
      return { post: p, score };
    })
    .filter((item) => item.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, 2)
    .map((item) => item.post);

  if (scored.length === 0) return '';
  return `
      <div class="article-related-group">
        <h2 class="section-title" style="margin-top:0;">関連記事</h2>
        <div class="article-related-grid">${buildArticleCards(scored, '..')}</div>
      </div>`;
}

function buildInsightCard(eyebrow, title, content, variant = '') {
  if (!content) return '';
  const className = variant ? `article-insight-card article-insight-card--${variant}` : 'article-insight-card';
  if (Array.isArray(content)) {
    return `
      <section class="${className}">
        <div class="article-insight-eyebrow">${escape(eyebrow)}</div>
        <h2 class="article-insight-title">${escape(title)}</h2>
        <ul class="article-insight-list">
          ${content.map((item) => `<li><span class="article-insight-bullet">•</span><span>${escape(item)}</span></li>`).join('')}
        </ul>
      </section>`;
  }
  return `
    <section class="${className}">
      <div class="article-insight-eyebrow">${escape(eyebrow)}</div>
      <h2 class="article-insight-title">${escape(title)}</h2>
      <p class="article-insight-text">${escape(content)}</p>
    </section>`;
}

module.exports = { tokenizeForRelated, buildArticleCards, buildRelatedArticles, buildContextualRelatedArticles, buildInsightCard };
