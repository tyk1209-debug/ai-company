'use strict';

const { SITE_NAME, SITE_DESC, SITE_URL } = require('../config');
const { EXPLAINER_GUIDES } = require('../content/explainerGuides');
const { htmlHead, htmlHeader, htmlFooter } = require('../layout');
const { buildGuideGrid } = require('./guides');
const { organizationJsonLd, webPageJsonLd, collectionPageJsonLd, breadcrumbJsonLd, itemListJsonLd } = require('../seo');
const { buildSidebar, buildHomeSidebarWidgets } = require('../sidebarTools');
const { formatDate, excerpt, categoryLabel, escape } = require('../utils');
const { thumbStyle } = require('../visuals');
const { arrangeForHome } = require('../homeSelection');

const HOME_FEATURED_POSTS = 3;
const HOME_ARTICLES_PER_PAGE = 10;

/**
 * トップページと一覧ページで使う記事の並び。1ページ目だけ配信元の偏りを抑える。
 * @param {object[]} posts - 新しい順の全記事
 * @returns {object[]}
 */
function homeOrder(posts) {
  return arrangeForHome(posts, HOME_FEATURED_POSTS + HOME_ARTICLES_PER_PAGE);
}

function homeArchiveUrl(pageNumber) {
  return pageNumber <= 1 ? `${SITE_URL}/` : `${SITE_URL}/page/${pageNumber}/`;
}

function homeArchiveHref(pageNumber) {
  return pageNumber <= 1 ? '/' : `/page/${pageNumber}/`;
}

function buildHomeCategoryNav() {
  return `
  <div class="category-nav-wrapper">
    <div class="category-nav-inner">
      <div class="category-nav" id="categoryNav">
        <button class="cat-tab active" data-filter="ALL">すべて</button>
        <button class="cat-tab" data-filter="REVIT">Revit</button>
        <button class="cat-tab" data-filter="ARCHICAD">Archicad</button>
        <button class="cat-tab" data-filter="BIM_ECOSYSTEM">BIM全般</button>
        <button class="cat-tab" data-filter="AI_DX,BIM_AI,AI">AI/DX</button>
        <button class="cat-tab" data-filter="IFC">IFC</button>
        <button class="cat-tab" data-filter="GLOOBE">GLOOBE</button>
        <button class="cat-tab" data-filter="CONSTRUCTION_TECH">建設テック</button>
      </div>
    </div>
  </div>
  <script>
    (function() {
      var nav = document.getElementById('categoryNav');
      if (!nav) return;
      nav.addEventListener('click', function(e) {
        var btn = e.target.closest('.cat-tab');
        if (!btn) return;
        nav.querySelectorAll('.cat-tab').forEach(function(b) { b.classList.remove('active'); });
        btn.classList.add('active');
        var filter = btn.getAttribute('data-filter');
        var filters = filter === 'ALL' ? null : filter.split(',');
        document.querySelectorAll('.article-card').forEach(function(card) {
          if (!filters) {
            card.style.display = '';
          } else {
            var cat = card.getAttribute('data-category') || '';
            card.style.display = filters.indexOf(cat) !== -1 ? '' : 'none';
          }
        });
      });
    })();
  </script>`;
}

function buildHomeArticleCards(posts, base = '.') {
  return posts.map((post, index) => {
    const slug = post.slug;
    const catLabel = categoryLabel(post.category);
    const catKey = (post.category || 'OTHER').toUpperCase();
    const date = formatDate(post.pubDate);
    const snippetText = post.bodyJa || post.postText || post.summary || '';
    const snip = excerpt(snippetText, 100);
    const thumb = thumbStyle(catKey, base, post);

    return `
      <article class="article-card${index === 0 ? ' article-card--lead' : ''}" data-category="${escape(catKey)}">
        <div class="card-thumb" style="${thumb}">
          <div class="card-thumb-badge"><span class="badge">${escape(catLabel)}</span></div>
        </div>
        <div class="card-body">
          ${index === 0 ? '<div class="article-card-kicker">注目</div>' : ''}
          <h2 class="card-title">
            <a href="${base}/posts/${escape(slug)}.html">${escape(post.titleJa || post.title)}</a>
          </h2>
          <p class="card-excerpt">${escape(snip)}</p>
          <div class="card-footer">
            <div class="card-meta-info">
              <span>${escape(post.source || '')}</span>
              <span class="card-meta-sep">·</span>
              <span>${escape(date)}</span>
            </div>
            <a class="card-read-more" href="${base}/posts/${escape(slug)}.html">続きを読む →</a>
            <a class="share-btn" href="https://twitter.com/intent/tweet?text=${encodeURIComponent(post.titleJa || post.title)}&url=${encodeURIComponent(SITE_URL + '/posts/' + slug + '.html')}" target="_blank" rel="noopener noreferrer">X</a>
          </div>
        </div>
      </article>`;
  }).join('');
}

function buildArchivePagination(currentPage, totalPages) {
  if (totalPages <= 1) return '';

  const pageNumbers = [];
  for (let page = 1; page <= totalPages; page++) {
    if (page === 1 || page === totalPages || Math.abs(page - currentPage) <= 1) {
      pageNumbers.push(page);
    }
  }

  const items = [];
  if (currentPage > 1) {
    items.push(`<a href="${homeArchiveHref(currentPage - 1)}" aria-label="前のページ">‹</a>`);
  }

  let lastPage = 0;
  for (const page of pageNumbers) {
    if (lastPage && page - lastPage > 1) {
      items.push('<span>…</span>');
    }
    if (page === currentPage) {
      items.push(`<span class="active">${page}</span>`);
    } else {
      items.push(`<a href="${homeArchiveHref(page)}">${page}</a>`);
    }
    lastPage = page;
  }

  if (currentPage < totalPages) {
    items.push(`<a href="${homeArchiveHref(currentPage + 1)}" aria-label="次のページ">›</a>`);
  }

  return `
        <nav class="pagination" aria-label="記事一覧のページ送り">
          ${items.join('')}
        </nav>`;
}

function buildHomeArchivePage(pagePosts, allPosts, currentPage, totalPages) {
  const base = '../..';
  const articleCount = allPosts.length;
  const pageTitle = `${SITE_NAME} | ニュース一覧 ${currentPage}ページ目`;
  const pageDesc = `AEC News Japan の過去ニュース一覧です。${currentPage}ページ目で、トップページに表示しきれない記事を新しい順に辿れます。`;
  const canonicalUrl = homeArchiveUrl(currentPage);
  const pageJsonLd = collectionPageJsonLd(pageTitle, pageDesc, canonicalUrl);
  const breadcrumbLd = breadcrumbJsonLd([
    { name: 'ホーム', url: `${SITE_URL}/` },
    { name: `ニュース一覧 ${currentPage}ページ目`, url: canonicalUrl },
  ]);
  const itemListLd = itemListJsonLd(
    `${SITE_NAME} ニュース一覧 ${currentPage}ページ目`,
    canonicalUrl,
    pagePosts.slice(0, 20).map((post) => ({
      name: post.titleJa || post.title,
      url: `${SITE_URL}/posts/${post.slug}.html`,
    }))
  );
  const cards = buildHomeArticleCards(pagePosts, base);
  const paginationHtml = buildArchivePagination(currentPage, totalPages);

  return htmlHead(pageTitle, pageDesc, canonicalUrl, base, [pageJsonLd, breadcrumbLd, itemListLd], {
    keywords: ['BIM', 'AEC', '建設DX', 'ニュース一覧', 'Revit', 'Archicad', 'IFC', `ニュース一覧 ${currentPage}ページ目`],
  }) +
    htmlHeader(base) +
    buildHomeCategoryNav() +
    `
  <div class="container">
    <div class="content-with-sidebar" style="padding: 1.35rem 0 4rem;">
      <main>
        <div class="guide-intro" style="margin-bottom:1.25rem;">
          <h1 class="reference-books-title">ニュース一覧</h1>
          <p class="reference-books-desc">トップページに表示しきれない過去の記事を、新しい順に一覧できます。${currentPage} / ${totalPages} ページです。</p>
        </div>
        <div class="article-list">
          ${cards}
        </div>
        ${paginationHtml}
      </main>
      ${buildSidebar(allPosts, base, buildHomeSidebarWidgets(base))}
    </div>
  </div>
  <section class="cta-block">
    <div class="cta-block-inner">
      <div class="cta-block-text">
        <h2 class="cta-block-title">BIM・AEC の最新動向を、ここでまとめて</h2>
        <p class="cta-block-desc">世界中の専門ニュースをAIが日本語で編集。Revit・Archicad・IFC・建設DXの動向を無料で追えます。</p>
        <a class="cta-block-btn" href="${base}/about.html">このサイトについて →</a>
      </div>
    </div>
  </section>` +
    htmlFooter(base, articleCount);
}

function buildIndex(allPosts, totalCount = 0) {
  const posts = homeOrder(allPosts);
  const articleCount = totalCount || posts.length;
  const topGuides = EXPLAINER_GUIDES.slice(0, 4);
  const archivePosts = posts.slice(HOME_FEATURED_POSTS);
  const totalPages = Math.max(1, Math.ceil(archivePosts.length / HOME_ARTICLES_PER_PAGE));
  const guideSectionHtml = `
    <section id="guides" style="margin-bottom:2rem;">
      <h2 class="section-title">基礎解説</h2>
      <div class="guide-intro" style="margin-bottom:1rem;">
        <h2 class="reference-books-title">ニュースを読む前に押さえたい基礎解説</h2>
        <p class="reference-books-desc">BIM、Revit、Archicad、IFC、CDE、BIM×AIなど、実務で前提になるテーマを先に整理しておくと、ニュースの意味や実務への影響を判断しやすくなります。</p>
      </div>
      ${buildGuideGrid(topGuides, '.', '基礎解説')}
      <div style="margin-top:1rem;">
        <a class="cta-block-btn" href="./guides/index.html">基礎解説をすべて見る</a>
      </div>
    </section>`;

  // Hero: post[0] as main, posts[1-2] as subs
  const heroMain = posts[0];
  const heroMainHtml = heroMain ? `
      <a class="hero-main" href="./posts/${escape(heroMain.slug)}.html">
        <div class="hero-main-cat">${escape(categoryLabel(heroMain.category))}</div>
        <div class="hero-main-title">${escape(heroMain.titleJa || heroMain.title)}</div>
        <div class="hero-main-excerpt">${escape(excerpt(heroMain.bodyJa || heroMain.postText || heroMain.summary || '', 85))}</div>
        <div class="hero-main-meta">${escape(heroMain.source || '')} · ${escape(formatDate(heroMain.pubDate))}</div>
        <div class="hero-main-cta">続きを読む →</div>
      </a>` : '';
  const heroSubsHtml = `
      <div class="hero-subs">
        ${posts.slice(1, 3).map(post => `
        <a class="hero-sub" href="./posts/${escape(post.slug)}.html">
          <div class="hero-sub-cat">${escape(categoryLabel(post.category))}</div>
          <div class="hero-sub-title">${escape(post.titleJa || post.title)}</div>
          <div class="hero-sub-meta">${escape(post.source || '')} · ${escape(formatDate(post.pubDate))}</div>
        </a>`).join('')}
      </div>`;

  const latestPosts = archivePosts.slice(0, HOME_ARTICLES_PER_PAGE);
  const cards = buildHomeArticleCards(latestPosts, '.');
  const paginationHtml = buildArchivePagination(1, totalPages);

  const websiteJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    name: SITE_NAME,
    description: SITE_DESC,
    url: SITE_URL + '/',
    inLanguage: 'ja',
    publisher: organizationJsonLd(),
  };
  const homePageJsonLd = webPageJsonLd(
    `${SITE_NAME} | BIM・AEC・建設DXニュース`,
    SITE_DESC,
    SITE_URL + '/'
  );
  const homeNewsItemListLd = itemListJsonLd(
    `${SITE_NAME} 注目ニュース`,
    `${SITE_URL}/`,
    posts.slice(0, 10).map((post) => ({
      name: post.titleJa || post.title,
      url: `${SITE_URL}/posts/${post.slug}.html`,
    }))
  );
  const homeGuideItemListLd = itemListJsonLd(
    `${SITE_NAME} 基礎解説`,
    `${SITE_URL}/guides/index.html`,
    topGuides.map((guide) => ({
      name: guide.title,
      url: `${SITE_URL}/guides/${guide.slug}.html`,
    }))
  );

  return htmlHead(
    `${SITE_NAME} | BIM・AEC・建設DXニュース`,
    SITE_DESC,
    SITE_URL + '/',
    '.',
    [websiteJsonLd, homePageJsonLd, homeNewsItemListLd, homeGuideItemListLd],
    {
      keywords: ['BIM', 'AEC', '建設DX', 'Revit', 'Archicad', 'IFC', 'openBIM', 'BIM AI'],
    }
  ) +
    htmlHeader() +
    `
  <section class="hero">
    <div class="hero-inner">
      <div class="hero-left">
        <div class="hero-label">BIM × AI ニュースメディア</div>
        <h1 class="hero-title">BIM・AEC・建設DXの<br>重要ニュースを<em>AIが深掘り解説</em></h1>
        <p class="hero-desc">世界中のBIM・AECニュースを専門AIが編集・翻訳。Revit、Archicad、IFC、建設テック最新動向をお届けします。</p>
        <div class="hero-stats">
          <div class="hero-stat"><strong>${articleCount}</strong><span>専門記事</span></div>
          <div class="hero-stat"><strong>厳選</strong><span>して更新</span></div>
          <div class="hero-stat"><strong>AI</strong><span>解説付き</span></div>
        </div>
      </div>
      <div class="hero-right">
        <div class="hero-featured-label">注目記事</div>
        ${heroMainHtml}
        ${heroSubsHtml}
      </div>
    </div>
  </section>` +
    buildHomeCategoryNav() +
    `
  <div class="container">
    <div class="content-with-sidebar" style="padding: 1.35rem 0 4rem;">
      <main>
        ${guideSectionHtml}
        <h2 class="section-title">最新ニュース</h2>
        <div class="article-list">
          ${cards}
        </div>
        ${paginationHtml}
      </main>
      ${buildSidebar(allPosts, '.', buildHomeSidebarWidgets('.'))}
    </div>
  </div>
  <section class="cta-block">
    <div class="cta-block-inner">
      <div class="cta-block-text">
        <h2 class="cta-block-title">BIM・AECの最前線を、ここでまとめて</h2>
        <p class="cta-block-desc">世界中の専門ニュースをAIが日本語で編集。Revit・Archicad・IFC・建設DXの動向を無料でお届けします。</p>
        <a class="cta-block-btn" href="./about.html">このサイトについて →</a>
      </div>
    </div>
  </section>` +
    htmlFooter('.', articleCount);
}

module.exports = { HOME_FEATURED_POSTS, HOME_ARTICLES_PER_PAGE, homeOrder, homeArchiveUrl, homeArchiveHref, buildHomeCategoryNav, buildHomeArticleCards, buildArchivePagination, buildHomeArchivePage, buildIndex };
