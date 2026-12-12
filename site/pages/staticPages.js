'use strict';

const { SITE_NAME, SITE_URL, CONTACT_FORM_URL } = require('../config');
const { htmlHead, htmlHeader, htmlFooter } = require('../layout');
const { webPageJsonLd, breadcrumbJsonLd } = require('../seo');

// ---- static pages -----------------------------------------------------------

function buildPrivacyPage() {
  const pageTitle = `プライバシーポリシー | ${SITE_NAME}`;
  const pageDesc = `${SITE_NAME}のプライバシーポリシー、広告・Cookie・アクセス解析の取り扱いについて説明しています。`;
  const canonicalUrl = `${SITE_URL}/privacy.html`;
  const privacyJsonLd = webPageJsonLd(pageTitle, pageDesc, canonicalUrl);
  const breadcrumbLd = breadcrumbJsonLd([
    { name: 'ホーム', url: `${SITE_URL}/` },
    { name: 'プライバシーポリシー', url: canonicalUrl },
  ]);

  return htmlHead(pageTitle, pageDesc, canonicalUrl, '.', [privacyJsonLd, breadcrumbLd], {
    robots: 'index, follow, max-snippet:-1, max-image-preview:large',
  }) +
    htmlHeader() +
    `
  <div class="container">
    <main class="main-content">
      <div class="static-page">
        <h1>プライバシーポリシー</h1>
        <p>本ポリシーは、${SITE_NAME}（以下「当サイト」）における、ユーザー情報の取扱いを定めるものです。</p>

        <h2>1. 個人情報の収集について</h2>
        <p>当サイトでは、お問い合わせフォームを通じて、お名前やメールアドレスなどの情報をご提供いただく場合があります。取得した情報は、お問い合わせへの対応以外の目的では利用しません。</p>

        <h2>2. アクセス解析ツールについて</h2>
        <p>当サイトでは、Googleが提供するアクセス解析ツール「Google Analytics」を利用しています。Google AnalyticsはCookieを使用してトラフィックデータを収集しますが、個人を特定する情報は含みません。詳しくは <a href="https://policies.google.com/technologies/ads" target="_blank" rel="noopener noreferrer">Googleのポリシー</a> をご確認ください。</p>

        <h2>3. 広告・アフィリエイトについて</h2>
        <p>当サイトでは、第三者配信の広告サービス「Google アドセンス」を利用する場合があります。Google などの第三者配信事業者は Cookie を使用して、ユーザーが当サイトや他のウェブサイトに過去にアクセスした際の情報に基づいて広告を配信します。Google が広告 Cookie を使用することにより、ユーザーが当サイトや他のサイトにアクセスした際の情報に基づいて、Google やそのパートナーが適切な広告を表示できます。</p>
        <p>パーソナライズ広告は <a href="https://adssettings.google.com/" target="_blank" rel="noopener noreferrer">Google の広告設定</a> で無効にできます。また、<a href="https://www.aboutads.info/choices/" target="_blank" rel="noopener noreferrer">www.aboutads.info</a> にアクセスすれば、パーソナライズ広告に使われる第三者配信事業者の Cookie を無効にできます。Google によるデータの利用については <a href="https://policies.google.com/technologies/partner-sites" target="_blank" rel="noopener noreferrer">Google のポリシーと規約</a> をご確認ください。</p>
        <p>また、記事内やカテゴリページでアフィリエイトリンクを掲載することがあります。広告または提携リンクを含む場合は、その旨が分かるように表示します。</p>
        <p>Amazonのアソシエイトとして、${SITE_NAME}は適格販売により収入を得ています。</p>

        <h2>4. Cookieについて</h2>
        <p>当サイトでは、利便性向上や広告配信の最適化のためにCookieを使用する場合があります。ブラウザ設定からCookieを無効化することも可能ですが、一部の機能が正常に動作しない場合があります。</p>

        <h2>5. 免責事項</h2>
        <p>当サイトは、掲載情報の正確性や最新性に十分配慮していますが、その完全性を保証するものではありません。導入判断や購買判断を行う際は、必ず公式情報や一次情報をご確認ください。</p>

        <h2>6. 著作権について</h2>
        <p>当サイトに掲載している文章・画像等の著作権は、当サイトまたは正当な権利者に帰属します。無断転載・複製はご遠慮ください。</p>

        <h2>7. ポリシーの変更</h2>
        <p>本ポリシーは、法令改正や運営上の必要に応じて変更する場合があります。重要な変更がある場合は、サイト上でお知らせします。</p>

        <h2>8. お問い合わせ</h2>
        <p>本ポリシーに関するお問い合わせは、<a href="${CONTACT_FORM_URL}" target="_blank" rel="noopener noreferrer">お問い合わせフォーム</a>よりご連絡ください。</p>

        <p style="margin-top:2rem; color: var(--text-muted); font-size:0.85rem;">最終更新日: 2026年4月7日</p>
      </div>
    </main>
  </div>` +
    htmlFooter();
}

function buildAboutPage() {
  const pageTitle = `運営者情報 | ${SITE_NAME}`;
  const pageDesc = `${SITE_NAME}の編集方針、AI利用ポリシー、広告方針、お問い合わせ先をまとめています。`;
  const canonicalUrl = `${SITE_URL}/about.html`;
  const aboutJsonLd = webPageJsonLd(pageTitle, pageDesc, canonicalUrl);
  const breadcrumbLd = breadcrumbJsonLd([
    { name: 'ホーム', url: `${SITE_URL}/` },
    { name: '運営者情報', url: canonicalUrl },
  ]);

  return htmlHead(pageTitle, pageDesc, canonicalUrl, '.', [aboutJsonLd, breadcrumbLd], {
    robots: 'index, follow, max-snippet:-1, max-image-preview:large',
  }) +
    htmlHeader() +
    `
  <div class="container">
    <main class="main-content">
      <div class="static-page">
        <h1>運営者情報</h1>

        <h2>このサイトについて</h2>
        <p>${SITE_NAME}は、BIM・AEC・建設DXに関する国内外のニュースや製品情報を、日本語で整理・解説する専門メディアです。世界の動向を追いながら、日本の建築・建設実務にどう影響するかを短時間で把握できることを目的としています。海外メディアの単純翻訳ではなく、日本の設計事務所・ゼネコン・サブコン・FM事業者にとっての示唆を編集視点で加えることを重視しています。</p>

        <h2>運営者</h2>
        <p>運営: AEC News Japan 編集部</p>
        <p>編集責任者: 友繁 勇樹（建築・BIM分野の業務経験を持つ実務者。海外BIMベンダーでのプリセールス・導入支援業務を通じて、日本市場におけるBIM/AECツール導入の実情を把握。BIM・建設DXの一次情報を日本語で読める環境を整えるべく、本メディアを立ち上げ）</p>
        <p>所在地: 日本</p>
        <p>連絡先: <a href="${CONTACT_FORM_URL}" target="_blank" rel="noopener noreferrer">お問い合わせフォーム</a></p>

        <h2>対象領域</h2>
        <ul>
          <li>BIM、設計、施工、FMに関する実務ニュース</li>
          <li>建設DX、AI、デジタルツイン、CDEなどの関連技術</li>
          <li>Revit、Archicad、GLOOBE、IFCなどの製品・規格動向</li>
          <li>海外・国内の業界発表、技術記事、プレスリリース</li>
          <li>国土交通省BIM/CIM、建築BIM推進会議など国内政策動向</li>
        </ul>

        <h2>編集方針</h2>
        <p>当サイトは、単なる翻訳ではなく、日本のBIM・AEC実務にとって重要かどうかを基準に記事を編集しています。すべての記事で次の3点を満たすことを編集ルールとしています。</p>
        <ol>
          <li><strong>何が起きたか</strong> — 一次情報を確認した上で、事実関係を簡潔に整理する</li>
          <li><strong>なぜ重要か</strong> — BIM/AEC業界の文脈での意味づけを行う</li>
          <li><strong>日本の実務にどう影響するか</strong> — 国内のワークフロー・規格・商習慣を踏まえた視点を加える</li>
        </ol>
        <p>翻訳に終始する記事、単純な要約のみの記事は公開しません。記事は編集部が公開前に内容を確認しています。</p>

        <h2>情報源</h2>
        <p>記事は以下のような一次情報・専門ソースをもとに編集しています。</p>
        <ul>
          <li>各ソフトウェアベンダーの公式発表（Autodesk, Graphisoft, Bentley, Trimble など）</li>
          <li>国土交通省・建築BIM推進会議など公的機関の発表</li>
          <li>buildingSMART International / buildingSMART Japan</li>
          <li>海外専門メディア（AEC Magazine, BIMplus, Architosh など）の記事を出典明示の上で参照</li>
        </ul>
        <p>すべての記事には元記事・出典へのリンクを明示しています。</p>

        <h2>AI利用ポリシー</h2>
        <p>記事候補の収集、構成の下書き、用語の日本語化補助の一部にAIを活用しています。ただし以下のルールを設けています。</p>
        <ul>
          <li>公開記事は編集部が内容を確認したうえで公開する</li>
          <li>事実関係は一次情報で照合する</li>
          <li>引用・要約は出典を明示する</li>
          <li>AIの出力をそのまま掲載しない（日本市場視点の編集を加える）</li>
        </ul>
        <p>重要な判断や導入検討の際は、必ず元記事・公式発表・製品情報をご確認ください。</p>

        <h2>訂正・お問い合わせ方針</h2>
        <p>記事内容に誤り・更新の必要がある場合、<a href="${CONTACT_FORM_URL}" target="_blank" rel="noopener noreferrer">お問い合わせフォーム</a>からご連絡ください。確認のうえ、記事内に訂正の旨を明示して修正します。</p>

        <h2>広告・アフィリエイト方針</h2>
        <p>当サイトでは、読者にとって関連性が高いと判断した書籍や機材を紹介するために、広告やアフィリエイトリンクを使用する場合があります。紹介先の選定は編集方針に基づいて行い、広告であることが分かるように表示します。</p>
        <p>Amazonのアソシエイトとして、${SITE_NAME}は適格販売により収入を得ています。</p>

        <h2>免責事項</h2>
        <p>掲載情報の正確性には十分配慮していますが、完全性・最新性を保証するものではありません。最終的な判断は、必ず一次情報や公式情報を確認したうえで行ってください。</p>

        <h2>お問い合わせ</h2>
        <p>掲載内容や運営に関するご連絡は、<a href="${CONTACT_FORM_URL}" target="_blank" rel="noopener noreferrer">Googleフォームのお問い合わせ窓口</a>よりお願いいたします。</p>
        <p><a href="${CONTACT_FORM_URL}" target="_blank" rel="noopener noreferrer" style="display:inline-block; margin-top:0.75rem; background:var(--blue); color:#fff; padding:0.75rem 1.25rem; border-radius:6px; font-weight:700; text-decoration:none;">お問い合わせフォームを開く</a></p>

        <p style="margin-top:2rem; color: var(--text-muted); font-size:0.85rem;">最終更新日: 2026年4月7日</p>
      </div>
    </main>
  </div>` +
    htmlFooter();
}

module.exports = { buildPrivacyPage, buildAboutPage };
