'use strict';

const { getAffiliateLinks, getCareerAffiliates } = require('../../affiliateLinks.js');
const { buildRelatedArticles, buildContextualRelatedArticles } = require('../article/related');
const { linkifyGlossary, parseBodySections, getSectionInsight, normalizeInsightText, getSectionByLabels, isTableParagraphs, renderComparisonTable, renderFigureSection } = require('../article/sections');
const { SITE_NAME, SITE_URL, ADSENSE_REVIEW_MODE } = require('../config');
const { htmlHead, htmlHeader, htmlFooter } = require('../layout');
const { buildLearningGuidesSection } = require('./guides');
const { organizationJsonLd, breadcrumbJsonLd } = require('../seo');
const { buildSidebar } = require('../sidebarTools');
const { formatDate, excerpt, categoryLabel, categorySlug, escape } = require('../utils');
const { THUMB_IMAGES, resolveVisualKey, heroOgImageUrl } = require('../visuals');

function buildArticlePage(post, allPosts) {
  const catLabel = categoryLabel(post.category);
  const catKey = (post.category || 'OTHER').toUpperCase();
  const date = formatDate(post.pubDate);
  const bodyText = post.bodyJa || post.postText || post.summary || '';
  const readingMinutes = Math.max(1, Math.ceil(bodyText.length / 500));

  // ---- structured sections ----
  const sections = parseBodySections(post.bodyJa);
  const tldrSection = getSectionByLabels(sections, ['TL;DR', 'TLDR', '3行要約']);

  // ---- key points from sections ----
  const keyPoints = sections
    .filter(s => s.label && s.paragraphs.length > 0 && s !== tldrSection)
    .map(s => {
      // 最初の文（。区切り）を完全に表示。ない場合は最初の段落全体
      const firstSent = s.paragraphs[0].split('。')[0];
      const text = firstSent.length > 0 ? firstSent + '。' : s.paragraphs[0];
      return { label: s.label, text };
    })
    .slice(0, 5);

  // ---- editorial section ----
  // 本文と重複しないように、明示的な「日本への影響/見解/まとめ/考察」セクションがある場合のみ採用する。
  // 本文の最後のセクション（業界への影響など）と重複する 編集部の見解 は表示しない。
  const editLabels = ['日本への影響', '日本市場', '日本', '見解', 'まとめ', '考察'];
  const editSection = sections.find(s => s.label && editLabels.some(l => s.label.includes(l)) && s.paragraphs.length > 0);
  const editorialText = editSection && editSection.paragraphs.length > 0
    ? editSection.paragraphs.join('\n')
    : '';
  const explicitPracticalInsight = getSectionInsight(sections, ['実務でどう使うか', '実務への影響', '実務', '導入', '活用']);
  const industryInsight = getSectionInsight(sections, ['なぜ重要か', '業界への影響', '市場への影響', '業界', '市場'])
    || (sections.length > 0 ? { label: sections[sections.length - 1].label || '影響', text: sections[sections.length - 1].paragraphs.join(' ') } : null);
  const practicalInsight = explicitPracticalInsight
    || (!industryInsight && editSection ? { label: editSection.label || '実務', text: editSection.paragraphs.join(' ') } : null);
  const distinctPracticalInsight = practicalInsight && industryInsight
    && normalizeInsightText(practicalInsight.text) === normalizeInsightText(industryInsight.text)
      ? null
      : practicalInsight;
  const tldrItems = (tldrSection && tldrSection.paragraphs.length > 0
    ? tldrSection.paragraphs
    : keyPoints.slice(0, 3).map((kp) => `${kp.label}: ${kp.text}`)).slice(0, 3);

  // ---- body HTML ----
  const midPost = allPosts.find(p => p.slug !== post.slug && p.category === post.category);
  const midCardHtml = midPost ? `
    <div class="mid-related-card">
      <span class="mid-related-label">関連記事</span>
      <a class="mid-related-link" href="../posts/${escape(midPost.slug)}.html">${escape(midPost.titleJa || midPost.title)}</a>
      <span class="mid-related-cat">${escape(categoryLabel(midPost.category))}</span>
    </div>` : '';

  let bodyHtml = '';
  const glossaryUsed = new Set();
  if (post.bodyJa) {
    let sIdx = 0;
    for (const sec of sections) {
      if (sec === tldrSection) continue;
      if (sec === editSection) continue; // 編集部の見解として別カードで表示するため本文からは除外
      if (sec.label) {
        bodyHtml += `<h2 class="article-section-h2"><span>${escape(sec.label)}</span></h2>`;
      }
      if (isTableParagraphs(sec.paragraphs)) {
        bodyHtml += renderComparisonTable(sec.paragraphs);
      } else if (sec.label && /図解|分類/.test(sec.label)) {
        bodyHtml += renderFigureSection(sec.paragraphs);
      } else {
        bodyHtml += sec.paragraphs.map(p => `<p>${linkifyGlossary(escape(p), post.slug, '..', glossaryUsed)}</p>`).join('\n');
      }
      sIdx++;
      if (sIdx === 2 && midCardHtml) bodyHtml += midCardHtml;
    }
  } else if (post.postText) {
    bodyHtml = `<div class="ai-body-text" style="white-space:pre-wrap;font-size:1rem;line-height:2;">${escape(post.postText)}</div>`;
  } else {
    bodyHtml = `<p>${escape(post.summary || '')}</p>`;
  }

  // ---- affiliate ----
  // AdSense審査中は全アフィリエイトを停止する。
  const affiliates = ADSENSE_REVIEW_MODE ? [] : getAffiliateLinks(post);
  const careerAffiliates = ADSENSE_REVIEW_MODE ? [] : getCareerAffiliates(post);
  const productAffiliates = affiliates.filter(a => a.type !== 'career-service');

  const careerBannerHtml = careerAffiliates.map(a => `
    <div class="career-banner">
      <div class="career-banner-body">
        <div class="career-banner-label">PR・キャリア支援（広告）</div>
        <p class="career-banner-title">${escape(a.title)}</p>
        <p class="career-banner-desc">${escape(a.description || '')}</p>
      </div>
      <a href="${escape(a.url)}" target="_blank" rel="${escape(a.rel || 'nofollow noopener')}" class="career-banner-cta" onclick="typeof gtag==='function'&&gtag('event','affiliate_click',{item_id:'${escape(a.id)}',item_name:'${escape(a.title.slice(0,50))}',page_type:'post',page_slug:'${escape(post.slug)}'})">
        ${escape(a.linkText || '詳細を見る')} →
      </a>
      ${a.pixel ? `<img src="${escape(a.pixel)}" width="1" height="1" style="display:none" alt="">` : ''}
    </div>`).join('');

  const affiliateHtml = productAffiliates.length > 0 ? `
    <section class="reference-books">
      <div class="reference-books-label">関連アイテム（広告）</div>
      <h2 class="reference-books-title">この内容に関連する参考アイテム</h2>
      <p class="reference-books-desc">記事テーマと関連性の高い書籍、実務ツール、作業環境アイテムだけを掲載しています。理解を深めたい場合だけでなく、実際に試したい、業務環境を整えたい場面でも使いやすいものを選んでいます。</p>
      <p class="reference-books-note">編集部が記事文脈との相性を見て選定した参考アイテムです。リンクにはアフィリエイトを含みます。</p>
      <div class="reference-books-list">
        ${productAffiliates.map(a => `
          <div class="reference-book-item">
            <div class="reference-book-meta">
              <div class="reference-book-name">${escape(a.title)}</div>
              <div class="reference-book-copy">${escape(a.description || '関連テーマをさらに理解したい読者向けの参考書籍です。')}</div>
            </div>
            <a href="${escape(a.url)}" target="_blank" rel="${escape(a.rel || 'noopener sponsored')}" class="reference-book-link" onclick="typeof gtag==='function'&&gtag('event','affiliate_click',{item_id:'${escape(a.id||a.title.slice(0,30))}',item_name:'${escape(a.title.slice(0,50))}',page_type:'post',page_slug:'${escape(post.slug)}'})">  ${escape(a.linkText || 'Amazonで見る')}</a>
          </div>
        `).join('')}
      </div>
    </section>` : '';
  const learningGuidesHtml = buildLearningGuidesSection(post);

  // ---- editorial card ----
  const editorialTitle = editSection && editSection.label && /日本/.test(editSection.label)
    ? `日本への影響 — AEC News Japan 編集部視点`
    : `AEC News Japan 編集部の見解`;
  const editorialIcon = editSection && editSection.label && /日本/.test(editSection.label) ? '🇯🇵' : '💡';
  const editorialHtml = editorialText ? `
    <div class="article-editorial">
      <div class="article-editorial-header">
        <span class="article-editorial-icon">${editorialIcon}</span>
        <span class="article-editorial-title">${escape(editorialTitle)}</span>
      </div>
      <div class="article-editorial-text">${editorialText.split('\n').filter(s => s.trim()).map(p => `<p>${escape(p)}</p>`).join('')}</div>
    </div>` : '';


  // ---- hero summary ----
  const heroSummaryText = sections.length > 0 && sections[0].paragraphs.length > 0
      ? excerpt(sections[0].paragraphs[0], 130)
      : excerpt(bodyText || post.summary || '', 130);

  const pageTitle = `${post.titleJa || post.title} | ${SITE_NAME}`;
  const descText = excerpt(bodyText || post.summary || '', 120);
  const heroVisualKey = resolveVisualKey(catKey, post);
  const heroImg = (THUMB_IMAGES[heroVisualKey] || './assets/Getting-real-about-technology-part-1.webp').replace('./assets/', '../assets/');
  const heroBg = `linear-gradient(135deg, rgba(10,22,40,0.87) 0%, rgba(15,42,74,0.83) 100%), url('${heroImg}') center/cover no-repeat`;
  const catSlugStr = categorySlug(post.category || 'OTHER');
  const shareUrl = SITE_URL + '/posts/' + post.slug + '.html';

  const isoDate = post.pubDate ? new Date(post.pubDate).toISOString() : new Date().toISOString();
  const newsArticleJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'NewsArticle',
    headline: post.titleJa || post.title,
    description: descText,
    datePublished: isoDate,
    dateModified: isoDate,
    inLanguage: 'ja',
    url: shareUrl,
    articleSection: catLabel,
    image: [heroOgImageUrl(post.category, post)],
    publisher: organizationJsonLd(),
    mainEntityOfPage: { '@type': 'WebPage', '@id': shareUrl },
  };
  const articleKeywords = Array.from(new Set([
    post.titleJa || post.title,
    catLabel,
    post.source,
    ...(post.tags || []),
  ].filter(Boolean)));
  const articleBreadcrumbJsonLd = breadcrumbJsonLd([
    { name: 'ホーム', url: `${SITE_URL}/` },
    { name: catLabel, url: `${SITE_URL}/categories/${catSlugStr}.html` },
    { name: post.titleJa || post.title, url: shareUrl },
  ]);

  return htmlHead(
    pageTitle,
    descText,
    shareUrl,
    '..',
    [newsArticleJsonLd, articleBreadcrumbJsonLd],
    {
      ogType: 'article',
      articlePublishedTime: isoDate,
      articleModifiedTime: isoDate,
      articleSection: catLabel,
      articleTags: post.tags || [],
      image: heroOgImageUrl(post.category, post),
      keywords: articleKeywords,
    }
  ) +
    htmlHeader('..') +
    `
  <div class="article-hero" style="background: ${heroBg};">
    <div class="article-hero-inner">
      <nav class="article-hero-breadcrumb">
        <a href="../">ホーム</a> › <a href="../categories/${catSlugStr}.html">${escape(catLabel)}</a>
      </nav>
      <div class="article-hero-tags">
        <span class="article-hero-tag article-hero-tag--cat">${escape(catLabel)}</span>
        ${post.source ? `<span class="article-hero-tag article-hero-tag--source">${escape(post.source)}</span>` : ''}
      </div>
      <h1 class="article-hero-title">${escape(post.titleJa || post.title)}</h1>
      ${heroSummaryText ? `<p class="article-hero-summary">${escape(heroSummaryText)}</p>` : ''}
      <div class="article-hero-meta">
        <span>📅 ${escape(date)}</span>
        <span class="article-hero-meta-sep">·</span>
        <span>⏱ 約${readingMinutes}分</span>
        <span class="article-hero-meta-sep">·</span>
        <span>出典: ${escape(post.source || '')}</span>
      </div>
      <div class="article-hero-actions">
        <a class="article-hero-btn article-hero-btn--primary" href="${escape(post.link)}" target="_blank" rel="noopener noreferrer">原文を読む →</a>
        <a class="article-hero-btn article-hero-btn--share" href="https://twitter.com/intent/tweet?text=${encodeURIComponent(post.titleJa || post.title)}&url=${encodeURIComponent(shareUrl)}" target="_blank" rel="noopener noreferrer">𝕏 シェア</a>
      </div>
    </div>
  </div>
  <div class="container">
    <div class="article-layout">
      <main class="article-main">
        <div class="article-body-wrap">
          <div class="article-body">
            ${bodyHtml}
          </div>
        </div>
        ${editorialHtml}
        ${learningGuidesHtml}
        <div class="article-source-card">
          <span class="article-source-card-label">元記事・出典</span>
          <div class="article-source-card-info">
            <span class="article-source-card-name">${escape(post.source || '不明')}</span>
            <a href="${escape(post.link)}" target="_blank" rel="noopener noreferrer" class="article-source-card-link">原文を読む →</a>
          </div>
        </div>
        <div class="article-tags-row">
          <span class="article-tags-label">タグ:</span>
          <a class="article-tag" href="../categories/${catSlugStr}.html">${escape(catLabel)}</a>
          ${(post.tags || []).map((tag) => `<span class="article-tag">${escape(tag)}</span>`).join('')}
          ${post.source ? `<span class="article-tag article-tag--source">${escape(post.source)}</span>` : ''}
        </div>
        <div class="article-share-footer">
          <a class="share-btn-large" href="https://twitter.com/intent/tweet?text=${encodeURIComponent(post.titleJa || post.title)}&url=${encodeURIComponent(shareUrl)}" target="_blank" rel="noopener noreferrer">𝕏 でシェアする</a>
          <a class="back-btn" href="../">← 記事一覧に戻る</a>
        </div>
        ${careerBannerHtml}
        ${affiliateHtml}
        <div class="article-rail">
          ${buildContextualRelatedArticles(post, allPosts)}
          ${buildRelatedArticles(post, allPosts, '同カテゴリの関連記事')}
        </div>
      </main>
      ${buildSidebar(allPosts, '..')}
    </div>
  </div>
  <script>
    (function() {
      var fired = false;
      function onScroll() {
        if (fired) return;
        var scrolled = window.scrollY + window.innerHeight;
        var total = document.documentElement.scrollHeight;
        if (total > 0 && scrolled / total >= 0.5) {
          fired = true;
          if (typeof gtag === 'function') gtag('event', 'scroll_50', { event_category: 'engagement' });
          window.removeEventListener('scroll', onScroll);
        }
      }
      window.addEventListener('scroll', onScroll, { passive: true });
    })();
  </script>` +
    htmlFooter('..');
}

module.exports = { buildArticlePage };
