'use strict';

const { SITE_NAME, SITE_URL } = require('../config');
const { BIM_TOOL_COMPARISON, VENDOR_TRACKERS } = require('../content/toolComparison');
const { htmlHead, htmlHeader, htmlFooter } = require('../layout');
const { webPageJsonLd, breadcrumbJsonLd } = require('../seo');
const { formatDate, categoryLabel, escape } = require('../utils');

function matchesVendor(post, vendor) {
  const haystack = `${post.title || ''} ${post.titleJa || ''} ${post.summary || ''} ${post.bodyJa || ''}`.toLowerCase();
  return vendor.keywords.some((kw) => haystack.includes(kw.toLowerCase()));
}

function buildTimelinePage(posts) {
  const pageTitle = `BIM/AECベンダー アップデート履歴データベース | ${SITE_NAME}`;
  const pageDesc = 'Autodesk、Graphisoft、Nemetschek、Trimble、Bentley、福井コンピュータなど主要BIM/AECベンダーの製品アップデート・買収・戦略発表を時系列で整理した独自データベースです。';
  const canonicalUrl = `${SITE_URL}/timeline.html`;
  const pageJsonLd = webPageJsonLd(pageTitle, pageDesc, canonicalUrl);
  const breadcrumbLd = breadcrumbJsonLd([
    { name: 'ホーム', url: `${SITE_URL}/` },
    { name: 'ベンダーアップデート履歴', url: canonicalUrl },
  ]);

  const vendorBlocks = VENDOR_TRACKERS.map((vendor) => {
    const matching = posts
      .filter((p) => (p.titleJa || '').trim().length > 0)
      .filter((p) => matchesVendor(p, vendor))
      .sort((a, b) => {
        const da = a.pubDate ? new Date(a.pubDate).getTime() : 0;
        const db = b.pubDate ? new Date(b.pubDate).getTime() : 0;
        return db - da;
      });
    if (matching.length === 0) return null;

    const items = matching.slice(0, 20).map((p) => {
      const date = p.pubDate ? formatDate(p.pubDate) : '';
      return `
        <li class="vendor-timeline-item">
          <span class="vendor-timeline-date">${escape(date || '日付不明')}</span>
          <div class="vendor-timeline-content">
            <a class="vendor-timeline-title" href="./posts/${escape(p.slug)}.html">${escape(p.titleJa || p.title)}</a>
            <span class="vendor-timeline-cat">${escape(categoryLabel(p.category))}</span>
          </div>
        </li>`;
    }).join('');

    return `
      <section class="vendor-block" id="vendor-${vendor.id}">
        <h2 class="vendor-block-title">${escape(vendor.name)} <span class="vendor-count">${matching.length}件</span></h2>
        <ol class="vendor-timeline">${items}</ol>
      </section>`;
  }).filter(Boolean).join('');

  const vendorNav = VENDOR_TRACKERS.map((v) => {
    const count = posts.filter((p) => (p.titleJa || '').trim().length > 0 && matchesVendor(p, v)).length;
    if (count === 0) return '';
    return `<li><a href="#vendor-${v.id}">${escape(v.name)}<span class="vendor-nav-count">${count}</span></a></li>`;
  }).filter(Boolean).join('');

  return htmlHead(pageTitle, pageDesc, canonicalUrl, '.', [pageJsonLd, breadcrumbLd], {
    robots: 'index, follow, max-snippet:-1, max-image-preview:large',
    keywords: ['BIMベンダー', 'Autodesk アップデート', 'Graphisoft アップデート', 'AEC業界 動向'],
  }) +
    htmlHeader() +
    `
  <div class="container">
    <main class="main-content">
      <div class="static-page">
        <h1>BIM/AECベンダー アップデート履歴データベース</h1>

        <p>本ページは、AEC News Japan が収集・編集したニュース記事から、主要BIM/AECベンダーごとの動きを自動抽出して時系列に再整理した独自データベースです。「Autodeskは過去半年で何を発表したか」「Graphisoftの最近のリリースを一覧したい」といった、ベンダー軸での情報追跡を可能にします。</p>

        <p style="background: var(--blue-pale); padding: 1rem 1.25rem; border-radius:8px; border-left:4px solid var(--blue); font-size:0.9rem; line-height:1.7;"><strong>本データベースの位置づけ:</strong> 編集部が収集した記事から「ベンダー名・製品名のキーワードマッチ」で自動抽出しています。各ベンダーの戦略変化、買収、製品ローンチ、組織改編などをまとめて把握するための一次インデックスとしてご活用ください。各記事の詳細は元記事へのリンクからご確認いただけます。</p>

        <nav class="vendor-nav">
          <h2 class="vendor-nav-title">ベンダー一覧</h2>
          <ul>${vendorNav}</ul>
        </nav>

        ${vendorBlocks}

        <h2>関連リソース</h2>
        <ul>
          <li><a href="./compare.html">主要BIMツール比較マトリクス</a> — ツール選定の判断軸</li>
          <li><a href="./guides/index.html">BIM基礎解説</a> — 用語と概念の整理</li>
          <li><a href="./categories/bim-ecosystem.html">BIM全般のニュース</a> — 業界横断の動き</li>
        </ul>

        <p style="margin-top:2rem; color: var(--text-muted); font-size:0.85rem;">最終更新日: ${formatDate(new Date().toISOString())}</p>
        <p style="color: var(--text-muted); font-size:0.85rem;">本データベースは編集部が収集した公開記事から自動抽出しています。各ベンダーの公式アップデート履歴ではありません。最新情報は各ベンダー公式サイトをご確認ください。</p>
      </div>
    </main>
  </div>` +
    htmlFooter();
}

function buildCompareTablePage(posts) {
  const pageTitle = `主要BIMツール徹底比較マトリクス | ${SITE_NAME}`;
  const pageDesc = 'Revit、Archicad、GLOOBE、Vectorworks、Allplan、Tekla、OpenBuildings、BricsCAD BIM の主要BIM/AECツール8製品を、価格・IFC対応・日本拡張機能・ST-Bridge対応・構造連携・MEP・施工管理・AI機能・クラウド共同編集・国土交通省BIM/CIM対応など13項目で比較した独自マトリクスです。';
  const canonicalUrl = `${SITE_URL}/compare.html`;
  const pageJsonLd = webPageJsonLd(pageTitle, pageDesc, canonicalUrl);
  const breadcrumbLd = breadcrumbJsonLd([
    { name: 'ホーム', url: `${SITE_URL}/` },
    { name: '主要BIMツール比較マトリクス', url: canonicalUrl },
  ]);

  const tools = BIM_TOOL_COMPARISON.tools;
  const criteria = BIM_TOOL_COMPARISON.criteria;

  const headerRow = `<tr><th class="cmp-criterion">比較項目</th>${tools.map((t) => `<th class="cmp-tool"><span class="cmp-tool-name">${escape(t.name)}</span><span class="cmp-tool-vendor">${escape(t.vendor)}</span></th>`).join('')}</tr>`;
  const bodyRows = criteria.map((c) => {
    const cells = tools.map((t) => `<td>${escape(c.values[t.id] || '—')}</td>`).join('');
    const note = c.note ? `<div class="cmp-note">${escape(c.note)}</div>` : '';
    return `<tr><th class="cmp-row-label">${escape(c.label)}${note}</th>${cells}</tr>`;
  }).join('');

  return htmlHead(pageTitle, pageDesc, canonicalUrl, '.', [pageJsonLd, breadcrumbLd], {
    robots: 'index, follow, max-snippet:-1, max-image-preview:large',
    keywords: ['BIM 比較', 'Revit Archicad 比較', 'BIMツール 選定', 'GLOOBE Revit', 'ST-Bridge'],
  }) +
    htmlHeader() +
    `
  <div class="container">
    <main class="main-content">
      <div class="static-page">
        <h1>主要BIMツール徹底比較マトリクス（2026年版）</h1>

        <p>日本の建築・建設実務でBIM導入を検討する際、海外発信の比較記事は仕様や価格を網羅しているものの、日本特有の評価軸（日本拡張機能、ST-Bridge対応、国土交通省BIM/CIM標準への準拠、日本国内サポート体制など）が抜け落ちていることが多くあります。本マトリクスは、海外発信のグローバル仕様情報と、日本市場に特化した評価項目を統合し、編集部が独自に整理した8製品×13項目の比較表です。</p>

        <p style="background: var(--blue-pale); padding: 1rem 1.25rem; border-radius:8px; border-left:4px solid var(--blue); font-size:0.9rem; line-height:1.7;"><strong>本マトリクスの位置づけ:</strong> ツール選定の出発点となる「ファーストパス」のフィルタリング資料です。最終的な選定は、貴社の業務フロー、既存資産（CADデータ、テンプレート、ファミリ）、社内スキルセット、案件パイプラインに合わせて、各販社の実機デモ・トライアル契約を経て判断してください。価格・仕様は2026年時点の参考情報であり、変更されている可能性があります。</p>

        <h2>比較マトリクス本体</h2>
        <div class="cmp-table-wrapper">
          <table class="cmp-table">
            <thead>${headerRow}</thead>
            <tbody>${bodyRows}</tbody>
          </table>
        </div>

        <h2>編集部視点：選び方の判断軸</h2>
        <h3>意匠設計事務所が初めてBIM導入する場合</h3>
        <p>意匠表現の自由度、ファミリ・ライブラリの充実度、学習曲線の緩やかさを重視するなら <strong>Archicad</strong> または <strong>GLOOBE</strong> が候補。Archicadは国際的なBIMコミュニティとの親和性、GLOOBEは日本の建築実務（確認申請、構造一体運用）への適合度で優位。</p>

        <h3>ゼネコン設計部門が大規模化を見据える場合</h3>
        <p><strong>Revit</strong> が事実上の業界標準。Autodesk Construction Cloud / Forma との連携でBIM360時代から続く施工管理連携、海外案件・外注先との互換性が決め手。日本での人材プールも最大。</p>

        <h3>構造設計・鉄骨ファブが中心の場合</h3>
        <p><strong>Tekla Structures</strong> 一択に近い。構造ディテール表現力、製作図出力、鉄骨製造プロセスとの連携で他ツールを圧倒。</p>

        <h3>インフラ・公共大型案件中心の場合</h3>
        <p>Bentley の <strong>OpenBuildings Designer</strong> または Tekla / Revit の組み合わせ。国土交通省BIM/CIM案件の入札条件にも依存。</p>

        <h3>DWG資産との互換を最重視する場合</h3>
        <p><strong>BricsCAD BIM</strong> が現実解。AutoCAD互換ながらBIMモデリング機能を持ち、コスト面でも他のBIMツールより抑えやすい。</p>

        <h2>導入時に見落としがちな観点</h2>
        <ul>
          <li><strong>クラウド共同編集の運用コスト</strong>：複数人で同時編集する場合、サブスクの追加ライセンス費用が必要なケースが多い</li>
          <li><strong>テンプレート・ファミリ整備の社内工数</strong>：ツール選定後、社内テンプレ整備に半年〜1年かかる前提を持つ</li>
          <li><strong>下請け・協力会社の互換性</strong>：自社で導入してもデータの受け渡し相手が異なるツールを使う場合、IFC経由でのやり取りに精度ロスが生じる</li>
          <li><strong>サポート言語</strong>：海外ツールは日本語サポートの厚みに差がある。販社経由の保守体制を必ず事前確認</li>
          <li><strong>建築確認申請対応</strong>：BIM確認申請対応の動きが進む中、各ツールの図面出力品質と確認機関の運用相性を確認</li>
        </ul>

        <h2>ツール別の最新ニュース</h2>
        <p>各ツールの最新動向・アップデート情報は、以下のカテゴリ別ニュース一覧から確認できます。</p>
        <ul>
          <li><a href="./categories/revit.html">Revit関連ニュース</a></li>
          <li><a href="./categories/archicad.html">Archicad関連ニュース</a></li>
          <li><a href="./categories/gloobe.html">GLOOBE関連ニュース</a></li>
          <li><a href="./categories/bim-ecosystem.html">BIM全般のニュース</a></li>
        </ul>

        <h2>合わせて読みたい基礎解説</h2>
        <ul>
          <li><a href="./guides/bim.html">BIMとは何か（基礎解説）</a></li>
          <li><a href="./guides/revit.html">Revit徹底解説</a></li>
          <li><a href="./guides/archicad.html">Archicad徹底解説</a></li>
          <li><a href="./guides/ifc.html">IFCとは何か</a></li>
          <li><a href="./guides/openbim.html">openBIMの考え方</a></li>
          <li><a href="./guides/bim-manager.html">BIMマネージャーの役割</a></li>
        </ul>

        <p style="margin-top:2rem; color: var(--text-muted); font-size:0.85rem;">最終更新日: ${formatDate(new Date().toISOString())}</p>
        <p style="color: var(--text-muted); font-size:0.85rem;">本マトリクスは編集部の独自整理によるものであり、各ベンダーの公式比較資料ではありません。詳細な仕様確認は各社公式情報をご参照ください。</p>
      </div>
    </main>
  </div>` +
    htmlFooter();
}

module.exports = { matchesVendor, buildTimelinePage, buildCompareTablePage };
