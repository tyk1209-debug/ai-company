'use strict';

const { SITE_NAME, SITE_URL, ADSENSE_REVIEW_MODE } = require('../config');
const { EXPLAINER_GUIDES, EXPLAINER_GUIDE_MAP } = require('../content/explainerGuides');
const { htmlHead, htmlHeader, htmlFooter } = require('../layout');
const { webPageJsonLd, collectionPageJsonLd, breadcrumbJsonLd, itemListJsonLd, faqPageJsonLd } = require('../seo');
const { buildSidebar, buildRecommendedBooks } = require('../sidebarTools');
const { formatDate, excerpt, categoryLabel, escape, guideUrl } = require('../utils');
const { thumbStyle, heroThumbStyle, heroOgImageUrl } = require('../visuals');

function buildGuideCard(guide, base = '.', kicker = '基礎解説') {
  return `
    <article class="guide-card">
      <div class="card-thumb" style="${thumbStyle(guide.category, base, guide)}">
        <div class="card-thumb-badge"><span class="badge">${escape(categoryLabel(guide.category))}</span></div>
      </div>
      <div class="guide-card-body">
        <h3 class="guide-card-title"><a href="${guideUrl(guide.slug, base)}">${escape(guide.title)}</a></h3>
        <p class="guide-card-excerpt">${escape(guide.description)}</p>
        <a class="guide-card-link" href="${guideUrl(guide.slug, base)}">詳しく読む →</a>
      </div>
    </article>`;
}

function buildGuideGrid(guides, base = '.', kicker = '基礎解説') {
  if (!guides || guides.length === 0) return '';
  return `<div class="guide-grid">${guides.map((guide) => buildGuideCard(guide, base, kicker)).join('')}</div>`;
}

function inferRelevantGuides(post) {
  const haystack = `${post.title || ''} ${post.titleJa || ''} ${post.summary || ''} ${post.bodyJa || ''}`.toLowerCase();
  const category = (post.category || 'OTHER').toUpperCase();
  const picks = [];

  const add = (slug) => {
    const guide = EXPLAINER_GUIDE_MAP[slug];
    if (guide && !picks.find((item) => item.slug === slug)) picks.push(guide);
  };

  add('bim');

  if (category === 'REVIT' || haystack.includes('revit')) add('revit');
  if (category === 'ARCHICAD' || haystack.includes('archicad')) add('archicad');
  if (category === 'IFC' || haystack.includes('ifc')) add('ifc');
  if (haystack.includes('openbim') || haystack.includes('open bim')) add('openbim');
  if (haystack.includes('cde') || haystack.includes('common data environment') || haystack.includes('construction cloud') || haystack.includes('autodesk construction cloud') || haystack.includes('共通データ環境')) add('cde');
  if (category === 'BIM_AI' || haystack.includes('bim ai') || haystack.includes('ai') || haystack.includes('人工知能')) add('bim-ai');

  if (category === 'BIM_ECOSYSTEM') {
    add('openbim');
    add('cde');
    add('archicad');
  }

  if (category === 'BIM_AI' || category === 'AI_DX' || category === 'AI') {
    add('bim-ai');
    add('revit');
    add('archicad');
  }

  if (picks.length === 1) add('openbim');
  return picks.slice(0, 3);
}

function buildLearningGuidesSection(post) {
  const guides = inferRelevantGuides(post);
  if (guides.length === 0) return '';
  return `
    <section class="guide-intro">
      <div class="reference-books-label">理解を深める</div>
      <h2 class="reference-books-title">この内容を理解するならこちら</h2>
      <p class="reference-books-desc">ニュースだけではつかみにくい前提知識を、基礎解説でまとめています。まず概念を押さえてから読むと、記事の意味が追いやすくなります。</p>
      ${buildGuideGrid(guides, '..', '基礎解説')}
      <div style="margin-top:1rem;">
        <a class="cta-block-btn" href="../guides/index.html">基礎解説を一覧で見る</a>
      </div>
    </section>`;
}

function buildExplainerBooks(guide) {
  // AdSense審査中は基礎解説ページのアフィリエイト書籍枠も全停止する。
  if (ADSENSE_REVIEW_MODE) return '';
  if (guide.hideBooks || !guide.books || guide.books.length === 0) return '';
  return `
    <section class="guide-books">
      <div class="reference-books-label">${escape(guide.booksLabel || 'おすすめ書籍')}</div>
      <h2 class="reference-books-title">${escape(guide.booksTitle || 'この記事を理解するためのおすすめ書籍')}</h2>
      <p class="reference-books-desc">${escape(guide.booksIntro || '概念や運用設計は断片的な記事だけでは理解しにくいため、全体像を体系的に学べる書籍を紹介します。売り込みではなく、学習の順番を作るための導線です。')}</p>
      <div class="guide-books-grid">
        ${guide.books.map((book) => `
          <article class="guide-book-card">
            <div class="guide-book-audience">${escape(book.audience)}</div>
            <div class="guide-book-title">${escape(book.title)}</div>
            <p class="guide-book-desc">${escape(book.description)}</p>
            <a class="guide-book-link" href="${escape(book.url)}" target="_blank" rel="noopener noreferrer sponsored">${escape(guide.booksCtaLabel || 'Amazonで見る')}</a>
          </article>
        `).join('')}
      </div>
    </section>`;
}

function buildGuideComparisonTable(guide) {
  const table = guide.comparisonTable;
  if (!table || !Array.isArray(table.headers) || !Array.isArray(table.rows) || table.headers.length === 0 || table.rows.length === 0) return '';
  return `
    <section class="guide-section">
      <h2>${escape(table.title || '比較')}</h2>
      ${table.intro ? `<p>${escape(table.intro)}</p>` : ''}
      <div class="guide-compare-wrap">
        <table class="guide-compare-table">
          <thead>
            <tr>${table.headers.map((header) => `<th>${escape(header)}</th>`).join('')}</tr>
          </thead>
          <tbody>
            ${table.rows.map((row) => `
              <tr>${row.map((cell) => `<td>${escape(cell)}</td>`).join('')}</tr>
            `).join('')}
          </tbody>
        </table>
      </div>
    </section>`;
}

function buildGuideSectionBlock(section, options = {}) {
  if (!section || !section.title) return '';
  const body = Array.isArray(section.body)
    ? section.body.map((paragraph) => `<p>${escape(paragraph)}</p>`).join('')
    : (section.body ? `<p>${escape(section.body)}</p>` : '');
  const items = Array.isArray(section.items) && section.items.length > 0
    ? `<ul>${section.items.map((item) => `<li>${escape(item)}</li>`).join('')}</ul>`
    : '';
  const links = Array.isArray(section.links) && section.links.length > 0
    ? (options.sourceLinks
      ? `
          <ul class="guide-source-list">
            ${section.links.map((link) => `<li><a href="${escape(link.url)}" target="_blank" rel="noopener noreferrer">${escape(link.label || link.url)}</a></li>`).join('')}
          </ul>`
      : `<div class="guide-links">${section.links.map((link) => {
        const href = link.url ? escape(link.url) : guideUrl(link.slug, '..');
        const label = escape(link.text || link.label || href);
        const attrs = link.url ? ' target="_blank" rel="noopener noreferrer"' : '';
        return `<a href="${href}"${attrs}>${label}</a>`;
      }).join('')}</div>`)
    : '';
  return `
    <section class="guide-section">
      <h2>${escape(section.title)}</h2>
      ${body}
      ${items}
      ${links}
    </section>`;
}

function buildGuideMainSections(guide) {
  guide = { ...guide, selfStudyWhyHard: '' };
  if (Array.isArray(guide.contentSections) && guide.contentSections.length > 0) {
    return guide.contentSections.map((section) => buildGuideSectionBlock(section)).join('');
  }
  const sections = [];
  if (guide.industryImpact) sections.push({ title: '業界への影響', body: guide.industryImpact });
  if (guide.practicalImpact) sections.push({ title: '実務への影響', body: guide.practicalImpact });
  sections.push({ title: '特徴', items: guide.features || [] });
  sections.push({ title: '他との違い', items: guide.differences || [], links: guide.guideLinks || [] });
  sections.push({ title: '向いている人', items: guide.fit || [] });
  sections.push({ title: '実務での使われ方', items: guide.practicalUse || [] });
  sections.push({ title: '学習の難しさ', body: guide.difficulty });
  sections.push({ title: 'つまずくポイント', items: guide.stumblingPoints || [] });
  if (guide.selfStudyWhyHard) sections.push({ title: 'なぜ独学では難しいか', body: guide.selfStudyWhyHard });
  if (guide.learningMethod) sections.push({ title: '学習方法', body: guide.learningMethod });
  return sections.map((section) => buildGuideSectionBlock(section)).join('');
}

function buildGuideExtraSections(guide) {
  return (guide.extraSections || []).map((section) => buildGuideSectionBlock(section, { sourceLinks: true })).join('');
}

function buildGuideFaqItems(guide) {
  return [];
  const guideSubject = String(guide.title || '').replace(/\s*とは(?:\?|？)?$/, '');
  const faqs = [
    {
      question: `${guideSubject || guide.title}を一言でいうと？`,
      answer: guide.oneLine || guide.overview,
    },
    {
      question: `${guideSubject || guide.title}は実務でどう使われる？`,
      answer: Array.isArray(guide.practicalUse) ? guide.practicalUse.join(' ') : '',
    },
    {
      question: `${guideSubject || guide.title}はなぜ独学で難しい？`,
      answer: guide.selfStudyWhyHard || '',
    },
    {
      question: `${guideSubject || guide.title}を学ぶには？`,
      answer: guide.learningMethod || '',
    },
  ].filter((item) => item.answer && item.answer.trim());
  const extraFaqs = Array.isArray(guide.extraFaqs)
    ? guide.extraFaqs.filter((item) => item && item.question && item.answer)
    : [];
  return faqs.concat(extraFaqs);
}

function buildGuideFaqSection(guide) {
  const faqs = buildGuideFaqItems(guide);
  if (faqs.length === 0) return '';
  return `
    <section class="guide-section">
      <h2>よくある質問</h2>
      ${faqs.map((item) => `
        <div style="padding:0.85rem 0; border-top:1px solid #e5edf6;">
          <h3 style="font-size:0.98rem; color:var(--navy); margin-bottom:0.4rem;">${escape(item.question)}</h3>
          <p>${escape(item.answer)}</p>
        </div>`).join('')}
    </section>`;
}

// ピラーページ内の関連ニュースクラスタ：各ガイドのカテゴリに紐づく全ニュースを
// 自動収集して表示する。E-E-A-T のうち Expertise / Authoritativeness シグナル強化、
// 内部リンクの凝集度UP、AdSense 評価対策。
function buildGuideNewsCluster(guide, posts) {
  if (!posts || posts.length === 0) return '';
  const targetCategory = String(guide.category || '').toUpperCase();
  const matching = posts
    .filter((p) => String(p.category || '').toUpperCase() === targetCategory)
    .filter((p) => (p.titleJa || '').trim().length > 0)
    .sort((a, b) => {
      const da = a.pubDate ? new Date(a.pubDate).getTime() : 0;
      const db = b.pubDate ? new Date(b.pubDate).getTime() : 0;
      return db - da;
    })
    .slice(0, 12);
  if (matching.length === 0) return '';

  const items = matching.map((p) => {
    const date = p.pubDate ? formatDate(p.pubDate) : '';
    const excerptText = excerpt(p.bodyJa || p.summary || '', 90);
    return `
      <li class="cluster-news-item">
        <a class="cluster-news-link" href="../posts/${escape(p.slug)}.html">
          <div class="cluster-news-meta">${escape(categoryLabel(p.category))}${date ? ` · ${escape(date)}` : ''}</div>
          <div class="cluster-news-title">${escape(p.titleJa || p.title)}</div>
          ${excerptText ? `<div class="cluster-news-excerpt">${escape(excerptText)}</div>` : ''}
        </a>
      </li>`;
  }).join('');

  return `
        <div class="article-related-group" style="margin-top:3rem;">
          <h2 class="section-title" style="margin-top:0;">${escape(guide.title)}関連の最新ニュース</h2>
          <p class="reference-books-desc" style="margin-bottom:1.25rem;">「${escape(guide.title)}」カテゴリの公開済みニュース記事${matching.length}本を時系列順に整理しています。基礎解説と合わせて参照することで業界の動向を把握できます。</p>
          <ul class="cluster-news-list">${items}</ul>
        </div>`;
}

function buildExplainerPage(guide, posts) {
  const pageTitle = `${guide.title} | ${SITE_NAME}`;
  const pageDesc = guide.description;
  const canonicalUrl = `${SITE_URL}/guides/${guide.slug}.html`;
  const breadcrumbLd = breadcrumbJsonLd([
    { name: 'ホーム', url: `${SITE_URL}/` },
    { name: '基礎解説', url: `${SITE_URL}/guides/index.html` },
    { name: guide.title, url: canonicalUrl },
  ]);
  const pageLd = webPageJsonLd(pageTitle, pageDesc, canonicalUrl);
  const faqItems = buildGuideFaqItems(guide);
  const faqLd = faqItems.length > 0 ? faqPageJsonLd(faqItems) : null;
  const relatedGuides = guide.guideLinks
    .map((item) => EXPLAINER_GUIDE_MAP[item.slug])
    .filter(Boolean);

  return htmlHead(pageTitle, pageDesc, canonicalUrl, '..', [pageLd, breadcrumbLd, faqLd], {
    ogType: 'article',
    articleSection: '基礎解説',
    image: heroOgImageUrl(guide.category, guide),
    keywords: [guide.title, guide.category, 'BIM', ...(guide.guideLinks || []).map((item) => item.text)],
  }) +
    htmlHeader('..') +
    `
  <div class="article-hero" style="${heroThumbStyle(guide.category, '..', guide)}">
    <div class="article-hero-inner">
      <div class="article-hero-breadcrumb"><a href="../">ホーム</a><span class="article-hero-meta-sep">·</span><span>基礎解説</span></div>
      <h1 class="article-hero-title">${escape(guide.title)}</h1>
      <p class="article-hero-summary">${escape(guide.heroSummary)}</p>
      <div class="article-hero-actions">
        <a class="article-hero-btn article-hero-btn--primary" href="../#guides">基礎解説一覧を見る</a>
        <a class="article-hero-btn article-hero-btn--share" href="https://twitter.com/intent/tweet?text=${encodeURIComponent(`${guide.title}｜${SITE_NAME}`)}&url=${encodeURIComponent(canonicalUrl)}" target="_blank" rel="noopener noreferrer">𝕏 シェア</a>
      </div>
    </div>
  </div>
  <div class="container">
    <div class="content-with-sidebar" style="padding: 2.5rem 0 4rem;">
      <main>
        <section class="guide-intro">
          ${guide.oneLine ? `<div class="reference-books-label">一言でいうと</div><h2 class="reference-books-title">${escape(guide.oneLine)}</h2>` : '<div class="reference-books-label">概要</div><h2 class="reference-books-title">まず押さえるべき結論</h2>'}
          ${guide.oneLine ? `<p class="reference-books-desc">${escape(guide.overview)}</p>` : `<p class="reference-books-desc">${escape(guide.overview)}</p>`}
        </section>
        ${buildGuideMainSections(guide)}
        ${buildGuideComparisonTable(guide)}
        ${buildGuideExtraSections(guide)}
        ${buildGuideFaqSection(guide)}
        ${buildExplainerBooks(guide)}
        ${buildGuideNewsCluster(guide, posts)}
        <div class="article-share-footer">
          <a class="share-btn-large" href="https://twitter.com/intent/tweet?text=${encodeURIComponent(`${guide.title}｜${SITE_NAME}`)}&url=${encodeURIComponent(canonicalUrl)}" target="_blank" rel="noopener noreferrer">𝕏 でシェアする</a>
          <a class="back-btn" href="./index.html">← 基礎解説一覧に戻る</a>
        </div>
        <div class="article-related-group">
          <h2 class="section-title" style="margin-top:0;">あわせて読みたい基礎解説</h2>
          ${buildGuideGrid(relatedGuides, '..', '関連解説')}
        </div>
      </main>
      ${buildSidebar(posts, '..')}
    </div>
  </div>` +
    htmlFooter('..');
}

function buildGuidesIndexPage(posts) {
  const pageTitle = `基礎解説 | ${SITE_NAME}`;
  const pageDesc = 'BIM、Revit、Archicad、IFC、openBIM、CDE、BIM×AI、BIMマネージャーの基礎を整理した解説記事一覧です。';
  const canonicalUrl = `${SITE_URL}/guides/index.html`;
  const breadcrumbLd = breadcrumbJsonLd([
    { name: 'ホーム', url: `${SITE_URL}/` },
    { name: '基礎解説', url: canonicalUrl },
  ]);
  const pageLd = collectionPageJsonLd(pageTitle, pageDesc, canonicalUrl);
  const itemListLd = itemListJsonLd(
    '基礎解説一覧',
    canonicalUrl,
    EXPLAINER_GUIDES.map((guide) => ({
      name: guide.title,
      url: `${SITE_URL}/guides/${guide.slug}.html`,
    }))
  );

  return htmlHead(pageTitle, pageDesc, canonicalUrl, '..', [pageLd, breadcrumbLd, itemListLd], {
    keywords: ['BIM 解説', 'Revit 解説', 'Archicad 解説', 'IFC 解説', 'CDE 解説', 'BIM AI 解説'],
  }) +
    htmlHeader('..') +
    `
  <div class="cat-hero" style="background: linear-gradient(135deg, rgba(10,22,40,0.92) 0%, rgba(15,42,74,0.88) 100%), url('../assets/blue-ai-digital-cube.jpg') center/cover no-repeat;">
    <div class="cat-hero-inner">
      <nav class="cat-hero-breadcrumb">
        <a href="../">ホーム</a> · <span>基礎解説</span>
      </nav>
      <h1 class="cat-hero-title">基礎解説</h1>
      <p class="cat-hero-count">${EXPLAINER_GUIDES.length}本の解説記事</p>
    </div>
  </div>
  <div class="container">
    <div class="content-with-sidebar" style="padding: 2.5rem 0 4rem;">
      <main>
        <div class="guide-intro" style="margin-bottom:1.25rem;">
          <h2 class="reference-books-title">ニュースを読む前提知識をまとめたハブ</h2>
          <p class="reference-books-desc">最新ニュースの理解に必要な基礎知識をテーマ別に整理しています。BIM基礎、ソフト理解、データ連携、情報管理、AI活用、役割理解までを実務目線でつなげています。</p>
        </div>
        ${buildGuideGrid(EXPLAINER_GUIDES, '..', '基礎解説')}
      </main>
      ${buildSidebar(posts, '..', buildRecommendedBooks('BIM_ECOSYSTEM'))}
    </div>
  </div>` +
    htmlFooter('..', EXPLAINER_GUIDES.length);
}

module.exports = { buildGuideCard, buildGuideGrid, inferRelevantGuides, buildLearningGuidesSection, buildExplainerBooks, buildGuideComparisonTable, buildGuideSectionBlock, buildGuideMainSections, buildGuideExtraSections, buildGuideFaqItems, buildGuideFaqSection, buildGuideNewsCluster, buildExplainerPage, buildGuidesIndexPage };
