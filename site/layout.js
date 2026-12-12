'use strict';

const { SITE_CSS } = require('./styles');
const { SITE_NAME, SITE_DESC, SITE_URL, CURRENT_YEAR, ADSENSE_CLIENT_ID, ADSENSE_ENABLED } = require('./config');
const { escape } = require('./utils');
const { DEFAULT_OG_IMAGE } = require('./visuals');

// ---- shared HTML parts ------------------------------------------------------

/**
 * AdSense の読み込みタグ。停止中は審査前と同じコメントアウト形で出す（config.js の ADSENSE_ENABLED）。
 * @returns {string}
 */
function adsenseTag() {
  const src = `https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${ADSENSE_CLIENT_ID}`;
  if (ADSENSE_ENABLED) {
    return `  <!-- Google AdSense -->
  <script async src="${src}" crossorigin="anonymous"></script>`;
  }
  return `  <!-- Google AdSense (一時停止: 審査品質改善中) -->
  <!-- <script async src="${src}" crossorigin="anonymous"></script> -->`;
}

function htmlHead(title, desc, canonical, base = '.', jsonLd = null, options = {}) {
  const schemas = Array.isArray(jsonLd) ? jsonLd.filter(Boolean) : (jsonLd ? [jsonLd] : []);
  const jsonLdScript = schemas
    .map((schema) => `\n  <script type="application/ld+json">${JSON.stringify(schema)}</script>`)
    .join('');
  const metaDesc = desc && desc.length > 140 ? desc.substring(0, 139) + '...' : (desc || SITE_DESC);
  const ogType = options.ogType || 'website';
  const imageUrl = options.image || DEFAULT_OG_IMAGE;
  const robots = options.robots || 'index, follow, max-snippet:150, max-image-preview:large';
  const articleMeta = [
    options.articlePublishedTime
      ? `  <meta property="article:published_time" content="${escape(options.articlePublishedTime)}">`
      : '',
    options.articleModifiedTime
      ? `  <meta property="article:modified_time" content="${escape(options.articleModifiedTime)}">`
      : '',
    options.articleSection
      ? `  <meta property="article:section" content="${escape(options.articleSection)}">`
      : '',
    ...(options.articleTags || []).map((tag) => `  <meta property="article:tag" content="${escape(tag)}">`),
  ].filter(Boolean).join('\n');
  const keywordContent = Array.isArray(options.keywords)
    ? options.keywords.filter(Boolean).join(', ')
    : String(options.keywords || '');
  const truncatedDesc = desc && desc.length > 120 ? desc.substring(0, 119) + '…' : (desc || '');
  return `<!DOCTYPE html>
<html lang="ja">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${escape(title)}</title>
  <meta name="description" content="${escape(metaDesc)}">
  ${keywordContent ? `<meta name="keywords" content="${escape(keywordContent)}">` : ''}
  <link rel="canonical" href="${escape(canonical)}">
  <meta name="robots" content="${escape(robots)}">
  <meta name="author" content="AEC News Japan 編集部">
  <meta property="og:title" content="${escape(title)}">
  <meta property="og:description" content="${escape(metaDesc)}">
  <meta property="og:url" content="${escape(canonical)}">
  <meta property="og:type" content="${escape(ogType)}">
  <meta property="og:site_name" content="${SITE_NAME}">
  <meta property="og:locale" content="ja_JP">
  <meta property="og:image" content="${imageUrl}">
  <meta property="og:image:width" content="1200">
  <meta property="og:image:height" content="630">
  <meta name="twitter:card" content="summary_large_image">
  <meta name="twitter:title" content="${escape(title)}">
  <meta name="twitter:description" content="${escape(metaDesc)}">
  <meta name="twitter:image" content="${imageUrl}">
${articleMeta ? articleMeta + '\n' : ''}  <link rel="icon" type="image/svg+xml" href="${SITE_URL}/favicon.svg">
  <link rel="icon" type="image/png" sizes="48x48" href="${SITE_URL}/favicon.png">
  <link rel="apple-touch-icon" href="${SITE_URL}/favicon.png">${jsonLdScript}
${adsenseTag()}
  <!-- Google Analytics 4 -->
  <script async src="https://www.googletagmanager.com/gtag/js?id=G-HQXDS1Z41Y"></script>
  <script>
    window.dataLayer = window.dataLayer || [];
    function gtag(){dataLayer.push(arguments);}
    gtag('js', new Date());
    gtag('config', 'G-HQXDS1Z41Y');
  </script>
  <style>
${SITE_CSS}
  </style>
</head>
<body>`;
}

function htmlHeader(base = '.') {
  return `
  <header class="site-header">
    <div class="header-inner">
      <a href="${base}/" class="header-logo-link">
        <img src="${base}/assets/logo.svg" alt="${SITE_NAME}" class="logo-img">
      </a>
    </div>
  </header>`;
}

function htmlFooter(base = '.', articleCount = 0) {
  const countLine = articleCount > 0
    ? `<div class="footer-article-count">累計 ${articleCount} 記事を掲載</div>`
    : '';
  return `
  <footer class="site-footer">
    <div class="footer-nav">
      <a href="${base}/">ホーム</a>
      <a href="${base}/events.html">イベント</a>
      <a href="${base}/compare.html">BIMツール比較</a>
      <a href="${base}/glossary.html">用語集</a>
      <a href="${base}/timeline.html">ベンダー履歴</a>
      <a href="${base}/about.html">運営者情報</a>
      <a href="${base}/privacy.html">プライバシーポリシー</a>
    </div>
    <div class="footer-catchcopy">BIM・AEC・建設DXの最新ニュースをAIが日本語で解説</div>
    ${countLine}
    <div>&copy; ${CURRENT_YEAR} ${SITE_NAME}. All rights reserved.</div>
  </footer>
</body>
</html>`;
}

module.exports = { htmlHead, htmlHeader, htmlFooter };
