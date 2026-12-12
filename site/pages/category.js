'use strict';

const { SITE_NAME, SITE_URL } = require('../config');
const { htmlHead, htmlHeader, htmlFooter } = require('../layout');
const { collectionPageJsonLd, breadcrumbJsonLd, itemListJsonLd } = require('../seo');
const { buildSidebar, buildRecommendedBooks, buildCategoryLearningSection } = require('../sidebarTools');
const { formatDate, excerpt, categoryLabel, categorySlug, escape } = require('../utils');
const { THUMB_IMAGES, THUMB_GRADIENTS, resolveVisualKey, thumbStyle } = require('../visuals');

// ---- category page ----------------------------------------------------------

function buildCategoryPage(category, posts) {
  const label = categoryLabel(category);
  const catPosts = posts.filter((p) => (p.category || 'OTHER').toUpperCase() === category.toUpperCase());
  const categoryLearning = buildCategoryLearningSection(category.toUpperCase());
  const recommendedBooks = buildRecommendedBooks(category.toUpperCase());

  const cards = catPosts.map((post, index) => {
    const slug = post.slug;
    const catLabel = categoryLabel(post.category);
    const catKey = (post.category || 'OTHER').toUpperCase();
    const date = formatDate(post.pubDate);
    const snippetText = post.bodyJa || post.postText || post.summary || '';
    const snip = excerpt(snippetText, 100);
    const ts3 = thumbStyle(catKey, '..', post);

    return `
      <article class="article-card${index === 0 ? ' article-card--lead' : ''}">
        <div class="card-thumb" style="${ts3}">
          <div class="card-thumb-badge"><span class="badge">${escape(catLabel)}</span></div>
        </div>
        <div class="card-body">
          ${index === 0 ? '<div class="article-card-kicker">注目</div>' : ''}
          <h2 class="card-title">
            <a href="../posts/${escape(slug)}.html">${escape(post.titleJa || post.title)}</a>
          </h2>
          <p class="card-excerpt">${escape(snip)}</p>
          <div class="card-footer">
            <div class="card-meta-info">
              <span>${escape(post.source || '')}</span>
              <span class="card-meta-sep">·</span>
              <span>${escape(date)}</span>
            </div>
            <a class="read-more" href="../posts/${escape(slug)}.html">続きを読む →</a>
          </div>
        </div>
      </article>`;
  }).join('');

  const pageTitle = `${label}の記事一覧 | ${SITE_NAME}`;
  const pageDesc = `BIM・AEC・建設DXに関する${label}カテゴリの最新ニュース一覧です。`;
  const canonicalUrl = `${SITE_URL}/categories/${categorySlug(category)}.html`;
  const categoryJsonLd = collectionPageJsonLd(pageTitle, pageDesc, canonicalUrl);
  const itemListLd = itemListJsonLd(
    `${label} 一覧`,
    canonicalUrl,
    catPosts.slice(0, 20).map((post) => ({
      name: post.titleJa || post.title,
      url: `${SITE_URL}/posts/${post.slug}.html`,
    }))
  );
  const categoryKeywords = Array.from(new Set([
    label,
    `${label} ニュース`,
    `${label} 解説`,
    'BIM',
    'AEC',
    '建設DX',
  ]));
  const breadcrumbLd = breadcrumbJsonLd([
    { name: 'ホーム', url: `${SITE_URL}/` },
    { name: label, url: canonicalUrl },
  ]);

  const emptyMsg = catPosts.length === 0
    ? '<p style="color:var(--text-muted);padding:2rem 0;">このカテゴリの記事はまだありません。</p>'
    : '';

  const catKey2 = category.toUpperCase();
  const categoryVisualKey = resolveVisualKey(catKey2, { title: label });
  const catImg2 = (THUMB_IMAGES[categoryVisualKey] || './assets/Getting-real-about-technology-part-1.webp').replace('./assets/', '../assets/');
  const catGrad2 = THUMB_GRADIENTS[categoryVisualKey] || 'linear-gradient(135deg, rgba(30,58,95,0.65) 0%, rgba(37,99,235,0.65) 100%)';
  const catHeroBg = `linear-gradient(135deg, rgba(10,22,40,0.80) 0%, rgba(10,22,40,0.72) 100%), ${catGrad2}, url('${catImg2}') center/cover no-repeat`;

  return htmlHead(pageTitle, pageDesc, canonicalUrl, '..', [categoryJsonLd, breadcrumbLd, itemListLd], {
    keywords: categoryKeywords,
  }) +
    htmlHeader('..') +
    `
  <div class="cat-hero" style="background: ${catHeroBg};">
    <div class="cat-hero-inner">
      <nav class="cat-hero-breadcrumb">
        <a href="../">ホーム</a> › <span>${escape(label)}</span>
      </nav>
      <h1 class="cat-hero-title">${escape(label)}</h1>
      <p class="cat-hero-count">${catPosts.length}件の記事</p>
    </div>
  </div>
  <div class="container">
    <div class="content-with-sidebar" style="padding: 2.5rem 0 4rem;">
      <main>
        ${emptyMsg}
        <div class="article-list">
          ${cards}
        </div>
      </main>
      ${buildSidebar(posts, '..', `${categoryLearning}${recommendedBooks}`)}
    </div>
  </div>` +
    htmlFooter('..', catPosts.length);
}

module.exports = { buildCategoryPage };
