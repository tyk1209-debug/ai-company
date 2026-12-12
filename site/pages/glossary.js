'use strict';

const { SITE_NAME, SITE_URL } = require('../config');
const { BIM_GLOSSARY, GLOSSARY_CATEGORIES } = require('../content/glossary');
const { htmlHead, htmlHeader, htmlFooter } = require('../layout');
const { webPageJsonLd, breadcrumbJsonLd } = require('../seo');
const { formatDate, escape } = require('../utils');

function buildGlossaryPage() {
  const pageTitle = `BIM/AEC用語集 完全版（${BIM_GLOSSARY.length}語） | ${SITE_NAME}`;
  const pageDesc = `BIM、IFC、openBIM、LOD、BEP、CDE、ST-Bridge、Revit、Archicad、GLOOBE、ジェネレーティブデザイン、ポイントクラウドなど、BIM/AEC領域の専門用語${BIM_GLOSSARY.length}語を独自編集でまとめた完全用語集です。`;
  const canonicalUrl = `${SITE_URL}/glossary.html`;
  const pageJsonLd = webPageJsonLd(pageTitle, pageDesc, canonicalUrl);
  const breadcrumbLd = breadcrumbJsonLd([
    { name: 'ホーム', url: `${SITE_URL}/` },
    { name: 'BIM/AEC用語集', url: canonicalUrl },
  ]);

  const grouped = GLOSSARY_CATEGORIES.map((cat) => ({
    category: cat,
    items: BIM_GLOSSARY.filter((g) => g.category === cat),
  })).filter((g) => g.items.length > 0);

  const tocBlocks = grouped.map((g) => `
    <div class="glossary-toc-block">
      <h3 class="glossary-toc-cat">${escape(g.category)} (${g.items.length}語)</h3>
      <ul class="glossary-toc-list">
        ${g.items.map((item) => `<li><a href="#term-${item.id}">${escape(item.term)}</a></li>`).join('')}
      </ul>
    </div>`).join('');

  const sectionBlocks = grouped.map((g) => `
    <section class="glossary-section">
      <h2 class="glossary-cat-title">${escape(g.category)}</h2>
      ${g.items.map((item) => `
        <article class="glossary-term" id="term-${item.id}">
          <h3 class="glossary-term-name">
            ${escape(item.term)}
            ${item.reading && item.reading !== item.term ? `<span class="glossary-term-reading">${escape(item.reading)}</span>` : ''}
          </h3>
          ${item.aliases && item.aliases.length > 0 ? `<div class="glossary-term-aliases">別名: ${item.aliases.map((a) => escape(a)).join(' / ')}</div>` : ''}
          <p class="glossary-term-short"><strong>${escape(item.short)}</strong></p>
          <p class="glossary-term-detail">${escape(item.detail)}</p>
        </article>`).join('')}
    </section>`).join('');

  return htmlHead(pageTitle, pageDesc, canonicalUrl, '.', [pageJsonLd, breadcrumbLd], {
    robots: 'index, follow, max-snippet:-1, max-image-preview:large',
    keywords: ['BIM 用語', 'IFC 用語', 'BIM 用語集', 'BIM/AEC 専門用語', 'BIM/CIM 用語'],
  }) +
    htmlHeader() +
    `
  <div class="container">
    <main class="main-content">
      <div class="static-page">
        <h1>BIM/AEC用語集 完全版 — ${BIM_GLOSSARY.length}語の専門用語を独自編集</h1>

        <p>BIM・AEC・建設DX領域の専門用語${BIM_GLOSSARY.length}語を、編集部が独自に整理した用語集です。海外発信の用語と、日本の建築実務固有の用語（国土交通省BIM/CIM、ST-Bridge、Extensions JPN、建築BIM推進会議など）を統合的にカバーしています。</p>

        <p style="background: var(--blue-pale); padding: 1rem 1.25rem; border-radius:8px; border-left:4px solid var(--blue); font-size:0.9rem; line-height:1.7;"><strong>本用語集の特徴:</strong> 1行の定義に加え、各用語に「なぜ重要か」「実務でどう使うか」「日本市場での文脈」を含めた詳細解説を付与しています。BIM/AECの実務者・研究者・営業・経営層・学生が、業界の構造を素早く把握するための一次資料としてご活用ください。</p>

        <div class="glossary-toc">
          <h2 class="glossary-toc-title">目次（カテゴリ別）</h2>
          ${tocBlocks}
        </div>

        ${sectionBlocks}

        <h2>関連リソース</h2>
        <ul>
          <li><a href="./compare.html">主要BIMツール比較マトリクス</a> — ツール選定の判断軸</li>
          <li><a href="./timeline.html">ベンダーアップデート履歴</a> — 業界の時系列動向</li>
          <li><a href="./guides/index.html">BIM基礎解説</a> — トピック別の深掘り解説</li>
        </ul>

        <p style="margin-top:2rem; color: var(--text-muted); font-size:0.85rem;">最終更新日: ${formatDate(new Date().toISOString())}</p>
        <p style="color: var(--text-muted); font-size:0.85rem;">本用語集は編集部による独自整理です。各用語の公式定義は、buildingSMART、ISO、各ベンダー公式ドキュメントをご参照ください。</p>
      </div>
    </main>
  </div>` +
    htmlFooter();
}

module.exports = { buildGlossaryPage };
