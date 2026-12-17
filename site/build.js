'use strict';

const fs = require('fs');
const path = require('path');
const { MANUAL_POSTS } = require('../manualPosts.js');
const { SITE_URL, ROOT_DIR } = require('./config');
const { EXPLAINER_GUIDES } = require('./content/explainerGuides');
const { buildArticlePage } = require('./pages/article');
const { buildCategoryPage } = require('./pages/category');
const { buildEventsPage } = require('./pages/events');
const { buildGlossaryPage } = require('./pages/glossary');
const { buildExplainerPage, buildGuidesIndexPage } = require('./pages/guides');
const { HOME_FEATURED_POSTS, HOME_ARTICLES_PER_PAGE, homeOrder, homeArchiveUrl, buildHomeArchivePage, buildIndex } = require('./pages/home');
const { buildPrivacyPage, buildAboutPage } = require('./pages/staticPages');
const { buildTimelinePage, buildCompareTablePage } = require('./pages/vendor');
const { slugify, categorySlug } = require('./utils');
const { generateOgImages } = require('./visuals');

// ---- main -------------------------------------------------------------------

function main() {
  const postsFile = path.join(ROOT_DIR, 'data', 'posts.json');

  if (!fs.existsSync(postsFile)) {
    console.error('[generateSite] data/posts.json not found — skipping site generation');
    process.exit(0);
  }

  let posts;
  try {
    posts = JSON.parse(fs.readFileSync(postsFile, 'utf-8'));
  } catch (err) {
    console.error('[generateSite] Failed to parse posts.json:', err.message);
    process.exit(1);
  }

  if (!Array.isArray(posts) || posts.length === 0) {
    console.warn('[generateSite] No posts found — generating empty site');
    posts = [];
  }

  posts = [...MANUAL_POSTS, ...posts];

  // titleJaが空の記事（日本語化できなかった＝BIM無関係と判定済み）をサイト表示から除外
  const before = posts.length;
  posts = posts.filter((p) => p.titleJa && p.titleJa.trim() !== '');
  const excluded = before - posts.length;
  if (excluded > 0) {
    console.log(`[generateSite] titleJa未設定の記事を除外: ${excluded}件`);
  }

  // Assign slugs — respect pre-set slugs (e.g. weekly-YYYY-MM-DD)
  const usedSlugs = new Map();
  posts = posts.map((post) => {
    // If the post already has a valid slug, keep it
    if (post.slug && /^[a-z0-9-]+$/.test(post.slug)) {
      usedSlugs.set(post.slug, true);
      return post;
    }
    let base = slugify(post.title || 'post');
    if (!base) base = 'post';
    let slug = base;
    let counter = 1;
    while (usedSlugs.has(slug)) {
      slug = `${base}-${counter}`;
      counter++;
    }
    usedSlugs.set(slug, true);
    return { ...post, slug };
  });

  // Sort posts by pubDate descending (newest first)
  posts.sort((a, b) => {
    const da = a.pubDate ? new Date(a.pubDate).getTime() : 0;
    const db = b.pubDate ? new Date(b.pubDate).getTime() : 0;
    return db - da;
  });

  const archivePosts = homeOrder(posts).slice(HOME_FEATURED_POSTS);
  const homeArchivePageCount = Math.max(1, Math.ceil(archivePosts.length / HOME_ARTICLES_PER_PAGE));

  // Ensure posts/ directory exists
  const postsDir = path.join(ROOT_DIR, 'posts');
  if (!fs.existsSync(postsDir)) {
    fs.mkdirSync(postsDir, { recursive: true });
  }
  const expectedPostFiles = new Set(posts.map((post) => `${post.slug}.html`));
  const existingPostFiles = fs.readdirSync(postsDir).filter((name) => name.endsWith('.html'));
  let removedPostCount = 0;
  for (const filename of existingPostFiles) {
    if (!expectedPostFiles.has(filename)) {
      fs.unlinkSync(path.join(postsDir, filename));
      removedPostCount++;
    }
  }
  if (removedPostCount > 0) {
    console.log(`[generateSite] Removed ${removedPostCount} stale article pages from posts/`);
  }

  // Generate index.html
  fs.writeFileSync(path.join(ROOT_DIR, 'index.html'), buildIndex(posts, posts.length), 'utf-8');
  const pageDir = path.join(ROOT_DIR, 'page');
  if (!fs.existsSync(pageDir)) {
    fs.mkdirSync(pageDir, { recursive: true });
  }
  const expectedArchiveDirs = new Set(
    Array.from({ length: Math.max(0, homeArchivePageCount - 1) }, (_, index) => String(index + 2))
  );
  const existingArchiveDirs = fs.readdirSync(pageDir, { withFileTypes: true })
    .filter((entry) => entry.isDirectory() && /^\d+$/.test(entry.name))
    .map((entry) => entry.name);
  for (const dirName of existingArchiveDirs) {
    if (!expectedArchiveDirs.has(dirName)) {
      fs.rmSync(path.join(pageDir, dirName), { recursive: true, force: true });
    }
  }
  for (let pageNumber = 2; pageNumber <= homeArchivePageCount; pageNumber++) {
    const pagePosts = archivePosts.slice(
      (pageNumber - 2) * HOME_ARTICLES_PER_PAGE + HOME_ARTICLES_PER_PAGE,
      (pageNumber - 1) * HOME_ARTICLES_PER_PAGE + HOME_ARTICLES_PER_PAGE
    );
    const targetDir = path.join(pageDir, String(pageNumber));
    fs.mkdirSync(targetDir, { recursive: true });
    fs.writeFileSync(
      path.join(targetDir, 'index.html'),
      buildHomeArchivePage(pagePosts, posts, pageNumber, homeArchivePageCount),
      'utf-8'
    );
  }
  console.log(`[generateSite] Generated index.html${homeArchivePageCount > 1 ? ` + ${homeArchivePageCount - 1} archive pages` : ''}`);

  // Generate individual article pages
  let articleCount = 0;
  for (const post of posts) {
    const html = buildArticlePage(post, posts);
    fs.writeFileSync(path.join(postsDir, `${post.slug}.html`), html, 'utf-8');
    articleCount++;
  }
  console.log(`[generateSite] Generated ${articleCount} article pages in posts/`);

  // Generate explainer guide pages
  const guidesDir = path.join(ROOT_DIR, 'guides');
  if (!fs.existsSync(guidesDir)) {
    fs.mkdirSync(guidesDir, { recursive: true });
  }
  const expectedGuideFiles = new Set(['index.html', ...EXPLAINER_GUIDES.map((guide) => `${guide.slug}.html`)]);
  const existingGuideFiles = fs.readdirSync(guidesDir).filter((name) => name.endsWith('.html'));
  let removedGuideCount = 0;
  for (const filename of existingGuideFiles) {
    if (!expectedGuideFiles.has(filename)) {
      fs.unlinkSync(path.join(guidesDir, filename));
      removedGuideCount++;
    }
  }
  if (removedGuideCount > 0) {
    console.log(`[generateSite] Removed ${removedGuideCount} stale guide pages from guides/`);
  }
  let guideCount = 0;
  for (const guide of EXPLAINER_GUIDES) {
    const html = buildExplainerPage(guide, posts);
    fs.writeFileSync(path.join(guidesDir, `${guide.slug}.html`), html, 'utf-8');
    guideCount++;
  }
  fs.writeFileSync(path.join(guidesDir, 'index.html'), buildGuidesIndexPage(posts), 'utf-8');
  console.log(`[generateSite] Generated ${guideCount} explainer pages in guides/`);

  // Generate category pages
  const categoriesDir = path.join(ROOT_DIR, 'categories');
  if (!fs.existsSync(categoriesDir)) {
    fs.mkdirSync(categoriesDir, { recursive: true });
  }
  const allCategories = [...new Set(posts.map((p) => (p.category || 'OTHER').toUpperCase()))];
  const expectedCategoryFiles = new Set(allCategories.map((cat) => `${categorySlug(cat)}.html`));
  const existingCategoryFiles = fs.readdirSync(categoriesDir).filter((name) => name.endsWith('.html'));
  let removedCategoryCount = 0;
  for (const filename of existingCategoryFiles) {
    if (!expectedCategoryFiles.has(filename)) {
      fs.unlinkSync(path.join(categoriesDir, filename));
      removedCategoryCount++;
    }
  }
  if (removedCategoryCount > 0) {
    console.log(`[generateSite] Removed ${removedCategoryCount} stale category pages from categories/`);
  }
  let categoryCount = 0;
  for (const cat of allCategories) {
    const slug = categorySlug(cat);
    const html = buildCategoryPage(cat, posts);
    fs.writeFileSync(path.join(categoriesDir, `${slug}.html`), html, 'utf-8');
    categoryCount++;
  }
  console.log(`[generateSite] Generated ${categoryCount} category pages in categories/`);

  // Generate static pages
  fs.writeFileSync(path.join(ROOT_DIR, 'privacy.html'), buildPrivacyPage(), 'utf-8');
  console.log('[generateSite] Generated privacy.html');

  fs.writeFileSync(path.join(ROOT_DIR, 'about.html'), buildAboutPage(), 'utf-8');
  console.log('[generateSite] Generated about.html');

  fs.writeFileSync(path.join(ROOT_DIR, 'compare.html'), buildCompareTablePage(posts), 'utf-8');
  console.log('[generateSite] Generated compare.html');

  fs.writeFileSync(path.join(ROOT_DIR, 'timeline.html'), buildTimelinePage(posts), 'utf-8');
  console.log('[generateSite] Generated timeline.html');

  fs.writeFileSync(path.join(ROOT_DIR, 'glossary.html'), buildGlossaryPage(), 'utf-8');
  console.log('[generateSite] Generated glossary.html');

  // Generate events.html
  const eventsFile = path.join(ROOT_DIR, 'data', 'events.json');
  let events = [];
  if (fs.existsSync(eventsFile)) {
    try { events = JSON.parse(fs.readFileSync(eventsFile, 'utf-8')); } catch { events = []; }
  }
  fs.writeFileSync(path.join(ROOT_DIR, 'events.html'), buildEventsPage(events), 'utf-8');
  console.log(`[generateSite] Generated events.html (${events.length}件)`);

  // Generate sitemap.xml
  const now = new Date().toISOString().split('T')[0];
  const paginatedHomeUrls = Array.from({ length: Math.max(0, homeArchivePageCount - 1) }, (_, index) => ({
    loc: homeArchiveUrl(index + 2),
    lastmod: now,
    changefreq: 'weekly',
    priority: '0.6',
  }));
  const categoryUrls = allCategories.map((cat) => ({
    loc: `${SITE_URL}/categories/${categorySlug(cat)}.html`,
    lastmod: now,
    changefreq: 'weekly',
    priority: '0.7',
  }));
  const staticUrls = [
    { loc: `${SITE_URL}/`, lastmod: now, changefreq: 'daily', priority: '1.0' },
    { loc: `${SITE_URL}/guides/index.html`, lastmod: now, changefreq: 'weekly', priority: '0.9' },
    { loc: `${SITE_URL}/events.html`, lastmod: now, changefreq: 'weekly', priority: '0.8' },
    { loc: `${SITE_URL}/compare.html`, lastmod: now, changefreq: 'monthly', priority: '0.9' },
    { loc: `${SITE_URL}/timeline.html`, lastmod: now, changefreq: 'weekly', priority: '0.8' },
    { loc: `${SITE_URL}/glossary.html`, lastmod: now, changefreq: 'monthly', priority: '0.9' },
    ...paginatedHomeUrls,
    ...categoryUrls,
  ];
  const articleUrls = posts.map((post) => {
    const lastmod = post.pubDate
      ? new Date(post.pubDate).toISOString().split('T')[0]
      : now;
    return { loc: `${SITE_URL}/posts/${post.slug}.html`, lastmod, changefreq: 'monthly', priority: '0.8' };
  });
  const guideUrls = EXPLAINER_GUIDES.map((guide) => ({
    loc: `${SITE_URL}/guides/${guide.slug}.html`,
    lastmod: now,
    changefreq: 'monthly',
    priority: '0.7',
  }));
  const allUrls = [...staticUrls, ...guideUrls, ...articleUrls];
  const sitemapXml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${allUrls.map((u) => `  <url>
    <loc>${u.loc}</loc>
    <lastmod>${u.lastmod}</lastmod>
    <changefreq>${u.changefreq}</changefreq>
    <priority>${u.priority}</priority>
  </url>`).join('\n')}
</urlset>`;
  fs.writeFileSync(path.join(ROOT_DIR, 'sitemap.xml'), sitemapXml, 'utf-8');
  console.log(`[generateSite] Generated sitemap.xml (${allUrls.length} URLs)`);

  // Generate robots.txt
  // 注意: /assets/ をDisallowするとX/Facebook等のカードクローラーがOGP画像を
  // 取得できずシェアカードに画像が出なくなるため、ブロックしない。
  const robotsTxt = `User-agent: *
Allow: /
Crawl-delay: 10

Sitemap: ${SITE_URL}/sitemap.xml
`;
  fs.writeFileSync(path.join(ROOT_DIR, 'robots.txt'), robotsTxt, 'utf-8');
  console.log('[generateSite] Generated robots.txt');

  generateOgImages();

  console.log('[generateSite] Done.');
}

module.exports = { main };
