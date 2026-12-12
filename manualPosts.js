'use strict';

/**
 * manualPosts.js
 * Manually curated posts that are prepended to the generated posts list.
 * These are evergreen or high-value articles that may not come through RSS.
 */

const MANUAL_POSTS = [
  {
    slug: 'matterport-3d-spatial-data-platform-for-aec',
    title: 'Matterport: 3D spatial data platform for AEC and digital twins',
    titleJa: 'Matterportとは｜AEC・BIM・デジタルツインをつなぐ3D空間データプラットフォーム',
    link: 'https://matterport.com/ja',
    source: 'Matterport',
    pubDate: '2026-04-18T09:00:00.000Z',
    summary: 'Matterportは建物・空間を3Dデジタルデータとして記録・共有するプラットフォームです。竣工記録、既存建物調査、BIM連携、施設管理まで幅広い用途でAEC業界の実務を変えています。',
    fetchedAt: '2026-04-18T09:00:00.000Z',
    category: 'BIM_ECOSYSTEM',
    categoryHits: ['bim', 'aec', 'digital twin'],
    allCategories: ['BIM_ECOSYSTEM'],
    keywordHits: ['matterport', '3d scan', 'digital twin', 'bim', 'facility management'],
    score: 9,
    freshnessScore: 0,
    relevant: true,
    bodyJa: `【背景】
建設・不動産・施設管理の現場では、「現地に行かないと状況がわからない」「既存建物の正確な寸法や状況が図面にない」「竣工後に建物情報が散逸する」という課題が長年続いています。従来の対処法は写真撮影や手作業の採寸で、手間とコストがかかるうえ、情報の精度と再利用性に限界がありました。スマートフォンのLiDAR普及や3Dカメラの低価格化により、空間そのものをデジタルデータとして記録・活用する動きが急速に広がっています。

【内容】
Matterportは、建物や空間を360度3Dデータとして記録し、ブラウザ上でバーチャルウォークスルーを可能にするクラウドプラットフォームです。専用の3Dカメラ（Pro3など）だけでなく、iPhone・iPadのLiDARカメラやAndroid端末でも撮影でき、撮影データはMatterportクラウドに自動アップロードされて処理されます。生成されたデジタルモデルは、平面図の自動生成、距離・面積測定、OBJやEシリーズCADファイルのエクスポート、BIMソフトへの取り込みまで対応しています。2023年にCoStarグループが26億ドルで買収したことで、不動産データ基盤との統合が進んでいます。主な活用場面は、不動産バーチャル内見、建設現場の進捗記録、既存建物の改修前調査、竣工デジタルアーカイブ、ファシリティマネジメントのベースデータ整備などです。

【なぜ重要か】
建設DXの実務で課題になるのは「現場と設計事務所・発注者の情報共有の断絶」と「既存建物の正確なデータがない」という二点です。Matterportはこの両方を解決する手段として機能します。特に、点群データやBIMが整備されていない既存建物では、Matterportのスキャンデータが改修設計のベースになります。また、施工中の現場を定期撮影してクラウドで共有することで、遠隔での進捗確認や関係者間の情報整合が取りやすくなります。RevitやArchicadとの連携プラグインも提供されており、スキャンデータをBIMモデル作成の下絵として活用するリバースBIM（Scan-to-BIM）ワークフローが整いつつあります。

【日本への影響】
日本では既存建物の改修・リノベーション需要が増加しており、正確な現況図が取れない案件でのMatterport活用が広がっています。大手ゼネコンや設計事務所での現場記録・品質管理ツールとしての導入事例も出てきています。不動産会社では賃貸・売買物件のバーチャル内見として定着しつつあります。iPhoneのLiDARを使えば追加機材なしで試せるため、中小設計事務所でも導入障壁が低いのが特徴です。一方、Scan-to-BIMの精度はスキャン密度や処理品質に依存するため、BIM連携を前提とする場合は精度要件の事前確認が必要です。国土交通省が推進するi-Constructionや3Dモデルデータの整備方針とも方向性が合っており、公共建築分野での採用も今後拡大が見込まれます。`,
    xPostBody: '',
    japaneseSummary: '',
    postText: '',
  },
  {
    slug: 'revit-worksharing-basics',
    title: 'Revit worksharing basics',
    titleJa: 'Revitのワークシェアとは｜中央モデル・ローカル・同期の基本',
    link: 'https://help.autodesk.com/view/RVT/2026/ENU/?guid=GUID-0FC44807-DF06-4516-905A-4100281AC486',
    source: 'Autodesk Help',
    pubDate: '2026-04-06T09:00:00.000Z',
    summary: 'About Worksharing for Revit projects.',
    fetchedAt: '2026-04-08T00:00:00.000Z',
    category: 'REVIT',
    categoryHits: ['revit'],
    allCategories: ['REVIT'],
    keywordHits: ['revit', 'bim', 'worksharing'],
    score: 8,
    freshnessScore: 0,
    relevant: true,
    bodyJa: `【背景】
Revitは1人で3Dモデルを作るだけのソフトではなく、意匠・構造・設備や作図担当など複数のメンバーが同じ建物情報を同時に扱うことで真価を発揮するBIMツールです。ところが導入初期は、1つのRVTファイルを順番に回して編集したり、別々のファイルで作って後から合わせたりする運用になりがちです。その結果、上書き事故や最新版の取り違えが起き、「BIMは手間が増えるだけ」という評価につながってしまいます。こうした問題を構造的に解決するのがワークシェアです。

【内容】
ワークシェアは、1つのプロジェクトを「中央モデル」として共有し、各担当者がその「ローカルコピー」で作業する仕組みです。［コラボレート］タブの［ワークセット］からワークシェアを有効にすると、プロジェクトは中央モデルとして保存できるようになります。担当者は中央モデルを直接開かず、開くときに新しいローカルファイルを作成します。自分の変更は［中央モデルと同期］で反映し、他の人の変更は［最新を再ロード］で取り込みます。

【技術的ポイント】
押さえるべき仕組みは2つあります。1つ目は「ワークセット」で、要素を「外壁」「内装」「設備」などのまとまりに分け、表示の切り替えや、開くときに必要なワークセットだけを読み込む運用に使います。2つ目は「要素の借用」です。他の人が編集中の要素を触ると編集リクエストが発生し、相手が許可するまで変更できません。これによって同じ要素を2人が同時に書き換える事故を防ぎます。中央モデルの置き場所は、社内ネットワーク上のファイルサーバー、Revit Server、Autodesk Docsを使うクラウドワークシェア（BIM Collaborate Proが必要）から選べます。どの方式でも、こまめに同期する、作業の最後に自分の借用を解放する、ローカルファイルは定期的に作り直す、といった運用ルールを決めておくことが安定稼働の鍵です。

【業界への影響】
ワークシェアが定着すると、モデルは「誰かの成果物」から「チームで育てる共有データ」に変わります。誰がいつ何を変えたかを追いやすくなり、担当範囲も明確になるため、設計変更の取り込みや社外との調整が速くなります。逆に、ルールの無いまま始めると、同期の待ち時間や借用の衝突がストレスになり、ワークシェア自体が敬遠されてしまいます。

【日本への影響】
国内では、意匠・構造・設備を別会社や別部署が担当することが多く、ワークシェアとリンクモデルの使い分けが実務上の論点になります。社内の同じチームはワークシェア、社外の構造・設備はリンクで受け渡す、という切り分けが一般的です。国土交通省の「建築分野におけるBIMの標準ワークフローとその活用方策に関するガイドライン」でもBIM実行計画（BEP）で役割分担を定める考え方が示されており、ワークセットの分け方や同期ルールはBEPに書き込むべき具体的な項目です。また、拠点間のVPN越しにファイルベースの中央モデルを使うと同期が遅くなりやすいため、複数拠点で共同作業する事務所ではクラウドワークシェアの導入が検討対象になります。`,
    xPostBody: '',
    japaneseSummary: '',
    postText: '',
  },
  {
    slug: 'revit-view-templates-basics',
    title: 'Revit view templates basics',
    titleJa: 'Revitのビューテンプレートとは｜図面品質を揃える標準化の入口',
    link: 'https://help.autodesk.com/cloudhelp/2026/ENU/Revit-HaveYouTried/files/GUID-DD1AF833-EAA0-4C91-8CF3-EA8BB8B5C3D5.htm',
    source: 'Autodesk Help',
    pubDate: '2026-04-05T09:00:00.000Z',
    summary: 'View Templates in Revit.',
    fetchedAt: '2026-04-08T00:00:00.000Z',
    category: 'REVIT',
    categoryHits: ['revit'],
    allCategories: ['REVIT'],
    keywordHits: ['revit', 'view template', 'bim'],
    score: 8,
    freshnessScore: 0,
    relevant: true,
    bodyJa: `【背景】
Revitを導入した直後のチームでよく起こるのが、同じ建物を扱っているのに担当者ごとに図面の見え方が違う、という問題です。線の太さ、ハッチング、表示する要素、縮尺や詳細レベルを各自が個別のビューで調整すると、平面図ごとに表現がばらつき、チェックや修正に時間を取られます。Revitは表示を細かく調整できる分、そのまま放置すると図面品質が人に依存してしまいます。

【内容】
ビューテンプレートは、ビューの表示設定をまとめて保存し、複数のビューに同じルールを適用する機能です。整えた既存のビューから［表示］タブの［ビューテンプレート］→［現在のビューからテンプレートを作成］で作るか、［ビューテンプレートを管理］から新規に作成します。作ったテンプレートはプロパティパレットの「ビューテンプレート」欄でビューに割り当てます。割り当てると、テンプレートが管理する項目はビュー側でグレー表示になり、個別に変更できなくなります。これが表現を揃えるための仕組みです。

【技術的ポイント】
テンプレートで管理できる主な項目は、縮尺、詳細レベル、表示/グラフィックスの上書き、フィルタ、分野、フェーズフィルタ、平面図の表示範囲などです。各項目には「含める」のチェックがあり、テンプレートで固定する項目と、ビューごとに変えてよい項目を選べます。たとえば表示範囲だけは階ごとに変えたい場合は、そこだけチェックを外します。また、テンプレートを「割り当てる」のと「プロパティを一度だけ適用する」のは別の操作です。割り当ては継続的に連動し、適用はその時点の設定をコピーするだけです。ビュータイプ側に「新しいビューに適用するビューテンプレート」を設定しておけば、新しく作ったビューにも自動で標準が掛かります。作ったテンプレートは［プロジェクト標準を転送］で他のプロジェクトにコピーできます。

【業界への影響】
ビューテンプレートが整うと、図面表現の標準が個人の手元から組織のルールに移ります。新人や外部の協力者が参加しても同じ品質の図面を出しやすくなり、チェックは表現の揺れではなく設計内容そのものに集中できます。フィルタを使えば、防火区画や耐火性能ごとの色分けといった検討用の表示も、全ビューで同じ基準で再現できます。

【日本への影響】
日本の実務では、意匠図・確認申請図・施工図で求められる表現が異なり、さらに各社の作図基準も細かく決まっていることが多いため、海外標準のテンプレートのままでは使いにくい場面があります。社内の作図基準を、平面図用、天井伏図用、申請図用といったビューテンプレートに落とし込んでおくことが、Revitを国内実務に定着させる近道です。国土交通省が建築確認でのBIM活用を進めるなか、BIMモデルから出力する図面の表現を組織として揃えておくことは、申請図の作成でも効いてきます。テンプレート整備は、BIMマネージャーが最初に手を付けるべき標準化の作業の1つです。`,
    xPostBody: '',
    japaneseSummary: '',
    postText: '',
  },
  {
    slug: 'revit-schedules-basics',
    title: 'Revit schedules basics',
    titleJa: 'Revitの集計表とは｜数量・属性・図面連動を生かす基本',
    link: 'https://help.autodesk.com/cloudhelp/2026/ENU/Revit-DocumentPresent/files/GUID-F50D6FF4-859E-43A2-A2F6-81C84A1BA0EB.htm',
    source: 'Autodesk Help',
    pubDate: '2026-04-04T09:00:00.000Z',
    summary: 'Schedules in Revit.',
    fetchedAt: '2026-04-08T00:00:00.000Z',
    category: 'REVIT',
    categoryHits: ['revit'],
    allCategories: ['REVIT'],
    keywordHits: ['revit', 'schedule', 'quantity'],
    score: 8,
    freshnessScore: 0,
    relevant: true,
    bodyJa: `【背景】
Revitの価値は3D表示だけでなく、モデルに入れた属性や数量を図面や一覧表に直接つなげられる点にあります。それにもかかわらず、導入初期は3Dモデルを作るところで止まり、建具表や仕上表、数量の拾いは結局Excelに戻ってしまうケースが少なくありません。モデルと表が別々に管理されると、設計変更のたびに転記ミスや更新漏れが起き、BIMの利点が失われてしまいます。

【内容】
集計表は、モデル内の要素の情報を一覧にするビューです。［表示］タブの［集計］→［集計表/数量］から、壁、ドア、窓、部屋、設備機器などのカテゴリを選んで作成します。作成画面では、表に出す項目（フィールド）、条件による絞り込み（フィルタ）、並べ替えとグループ化、合計の出し方、見た目の書式を設定します。集計表はモデルと双方向に連動しており、表の中でパラメータの値を書き換えるとモデル側の要素も変わります。また、行を選んで［モデル内でハイライト表示］を使えば、該当する要素をすぐ確認できます。

【技術的ポイント】
実務でよく使う機能は4つあります。1つ目は「計算値」で、面積に単価を掛けるといった式をフィールドとして追加できます。2つ目は「キー集計表」で、仕上げの組み合わせなどをキーとして定義し、部屋にキーを割り当てるだけで床・壁・天井の仕上げを一括で設定できます。3つ目は「マテリアル拾い出し」で、要素を構成するマテリアルごとの面積や体積を集計できます。4つ目は「各インスタンスを項目別に表示」の切り替えで、1行ずつの一覧と、タイプごとの個数集計を使い分けられます。ただし、集計表で使える情報はモデルに入っている情報だけです。タグにも集計表にも同じ項目を使うには共有パラメータで定義しておく必要があり、パラメータ設計を最初に決めておくことが運用の成否を分けます。作った集計表はシートに配置して図面として出力でき、テキスト形式で書き出してExcelで加工することもできます。

【業界への影響】
集計表を使いこなすと、Revitは数量・仕様・図面の整合を1つのモデルで保つ基盤になります。設計変更の影響を数量で即座に確認でき、社内レビューや協力会社とのデータの受け渡しでも情報のズレが減ります。ファミリの理解と並んで、Revitを実務に定着させるための重要なテーマです。

【日本への影響】
日本の設計実務では、建具表や仕上表を独自の書式で作る文化が根強く、これらを集計表とキー集計表で作れるかどうかがRevit定着の分かれ目になります。一方で、モデルから拾った数量は、公共建築工事で使われる「建築数量積算基準」などの積算ルールとはそのまま一致しない点に注意が必要です。開口部の控除や数量の丸め方が異なるため、集計表の数量は概算や設計変更時の増減確認に使い、正式な積算は専用の積算ソフトや積算担当のルールで行う、という役割分担が現実的です。モデル数量と積算のつなぎ方は、国内のゼネコンや積算事務所でもBIM活用の論点として検討が進んでいます。`,
    xPostBody: '',
    japaneseSummary: '',
    postText: '',
  },
  {
    slug: 'nemetschek-group-reports-record-revenue-above-1-billion-euro-in-fiscal-year-2025',
    title: 'Nemetschek Group reports record revenue above 1 billion euro in fiscal year 2025',
    titleJa: 'Nemetschekグループ、2025年度に初の10億ユーロ超え — サブスク売上51%増で成長加速',
    link: 'https://www.nemetschek.com/en/news-media/successful-fiscal-year-2025',
    source: 'Nemetschek Newsroom',
    pubDate: '2026-03-19T00:00:00.000Z',
    fetchedAt: '2026-04-10T00:00:00.000Z',
    summary: 'Nemetschekグループが2025年度通期決算を発表。売上高は19.7%増の11億9,120万ユーロと初めて10億ユーロを超え、サブスクリプション・SaaS売上は51.2%増。13年連続で配当を増額する。',
    category: 'BIM_ECOSYSTEM',
    categoryHits: ['bim', 'aec'],
    allCategories: ['BIM_ECOSYSTEM'],
    keywordHits: ['nemetschek', 'bim', 'saas', 'subscription'],
    score: 9,
    freshnessScore: 0,
    relevant: true,
    bodyJa: '【背景】\nNemetschekグループは、Graphisoft（Archicad）、Vectorworks、Allplan、Bluebeam、Solibriなど建設・設計業界を代表する複数のBIMソフトウェアブランドを傘下に持つドイツの上場企業です。同グループの業績はBIM・AECソフトウェア市場全体の動向を映す指標として、業界関係者に広く注目されています。\n\n【内容】\n2025年度通期（1〜12月）決算において、Nemetschekグループは売上高11億9,120万ユーロ（前年比+19.7%、通貨調整後+22.6%）を達成し、グループ史上初めて10億ユーロの大台を突破した。なかでもサブスクリプション・SaaS売上は8億5,870万ユーロ（+51.2%）と急増し、売上全体に占める比率が大きく高まった。EBITDAは3億7,110万ユーロ（+23.3%）、利益率は前年の30.2%から31.2%に改善。営業キャッシュフローも4億290万ユーロ（+31.3%）と強含んだ。配当は1株あたり0.68ユーロ（+24%）と提案され、13年連続の増配となる。2026年は通貨調整後で14〜15%の売上成長と、EBITDA利益率32〜33%を目標に掲げている。\n\n【なぜ重要か】\nBIMソフトウェア業界の主要プレーヤーが安定した高成長を示したことは、AEC分野のデジタル化需要が世界的に継続していることを裏付けている。特にサブスク・SaaS転換が50%超という数字は、従来の永続ライセンス型からクラウド課金型へのビジネスモデルシフトが業界標準になりつつあることを意味する。ベンダー選定や予算計画に直結する情報として実務担当者は把握しておく必要がある。\n\n【日本への影響】\nGraphisoft JapanやVectorworks日本法人を通じた日本市場への投資継続が見込まれる。サブスク移行が進む中、国内ユーザーは永続ライセンスから年間サブスクへの切り替え判断を迫られる可能性がある。また、同社が注力するAIアシスタント機能（Archicad AI、Vectorworks AI Visualizerなど）が今後のアップデートで日本語対応に向けて強化されることが期待される。',
    xPostBody: '',
    japaneseSummary: '',
    postText: '',
  },
  {
    slug: 'maxon-enters-aec-market-with-redshift-for-vectorworks-and-revit-beta',
    title: 'Maxon enters AEC market with Redshift for Vectorworks and Revit beta',
    titleJa: 'MaxonがAEC市場に本格参入 — VectorworksとRevit向けリアルタイムレンダリング「Redshift」提供開始',
    link: 'https://www.nemetschek.com/en/news-media/maxon-marks-its-official-entry-aec-market-its-real-time-archviz-solution',
    source: 'Nemetschek Newsroom',
    pubDate: '2026-03-17T00:00:00.000Z',
    fetchedAt: '2026-04-10T00:00:00.000Z',
    summary: 'Nemetschek傘下のMaxonが「Redshift for Vectorworks」商用版と「Redshift for Autodesk Revit」ベータ版をリリース。BIMツール内でリアルタイム建築ビジュアライゼーションが可能になる。',
    category: 'BIM_ECOSYSTEM',
    categoryHits: ['bim', 'aec', 'revit'],
    allCategories: ['BIM_ECOSYSTEM'],
    keywordHits: ['maxon', 'redshift', 'vectorworks', 'revit', 'rendering'],
    score: 8,
    freshnessScore: 0,
    relevant: true,
    bodyJa: '【背景】\n建築ビジュアライゼーション市場では、設計者がBIMモデルから高品質なレンダリングを素早く生成したいというニーズが高まっています。従来はRevitやVectorworksからデータをエクスポートして別ソフトでレンダリングする工程が必要でしたが、その手間と時間がボトルネックになっていました。映像・VFX分野で実績を持つMaxon（Cinema 4D・Redshiftの開発元）のNemetschekグループ内での展開が注目されていました。\n\n【内容】\nNemetschekグループ傘下のMaxonは、「Redshift for Vectorworks」の商用版リリースと「Redshift for Autodesk Revit」のベータ版公開を発表し、AEC市場への本格参入を宣言した。Redshiftはリアルタイムレンダリングエンジンで、BIMモデルから映画品質のビジュアライゼーションを短時間で生成できる。「Capsules」と呼ぶアセットライブラリを月次更新で提供し、建築向けのマテリアルや照明設定を追加し続ける。Mac/Windows両対応で、Maya・HoudiniなどのDCCパイプラインとも接続できる設計になっている。2026年から2027年にかけてさらなるBIMツール統合が予定されている。\n\n【なぜ重要か】\n映像制作分野でトップクラスのレンダラーがVectorworks・Revitに直接統合されることで、設計者がプレゼン品質のビジュアルを設計ツール内で完結して作れる環境が整う。これは「設計ソフト＋別ツールでレンダリング」という従来の分断ワークフローを解消し、提案・監理・竣工記録の品質を底上げする可能性を持つ。\n\n【日本への影響】\nVectorworksはNemetschek Japanを通じて国内設計事務所に多数導入されており、Redshiftの統合はすぐに使える実務ツールとして国内ユーザーに恩恵をもたらす。RevitユーザーにとってもRedshift for Revitのベータ版は選択肢が広がる機会となる。価格面では既存レンダリングツールより手頃な設定を打ち出しており、コスト意識の高い中小設計事務所にも導入しやすい水準になる見込みだ。',
    xPostBody: '',
    japaneseSummary: '',
    postText: '',
  },
  {
    slug: 'nemetschek-group-at-digitalbau-2026-ai-software-solutions-and-connected-workflow',
    title: 'Nemetschek Group at digitalBAU 2026: AI software solutions and connected workflows',
    titleJa: 'NemetschekグループがdigitalBAU 2026を総力展示 — エージェントAIと全ブランド統合ワークフロー披露',
    link: 'https://www.nemetschek.com/en/news-media/digitalbau-2026',
    source: 'Nemetschek Newsroom',
    pubDate: '2026-03-12T00:00:00.000Z',
    fetchedAt: '2026-04-10T00:00:00.000Z',
    summary: '2026年3月24〜26日にケルンで開催されたdigitalBAU 2026にNemetschekグループが出展。ALLPLAN、Graphisoft、Vectorworks、Bluebeamなど全ブランドのAI機能と統合ワークフローを展示。',
    category: 'BIM_ECOSYSTEM',
    categoryHits: ['bim', 'aec', 'ai'],
    allCategories: ['BIM_ECOSYSTEM'],
    keywordHits: ['nemetschek', 'digitalbau', 'bim', 'ai', 'allplan', 'graphisoft'],
    score: 7,
    freshnessScore: 0,
    relevant: true,
    bodyJa: '【背景】\ndigitalBAUはドイツ・ケルンで隔年開催される建設デジタル化専門の国際見本市で、BIM・建設テック企業が最新製品・戦略を発表する主要プラットフォームです。2026年はAIとBIMの統合が業界の最大テーマとなっており、各社の展示内容が今後のロードマップを占う場として注目されていました。\n\n【内容】\nNemetschekグループは2026年3月24〜26日のdigitalBAU 2026（ケルン、ブース8.402）に全ブランドを結集させた。CEOのイヴ・パドリーヌ氏は「AIは建設・不動産業界の根本的変革を意味する」と述べ、同社が注力する3領域として「エージェントベースのAIシステム」「インテリジェント自動化」「製品固有のAI機能」を挙げた。主要展示内容はALLPLANの「AI Visualizer V2」と「AI Coder」、Bluebeam Maxの自動チェック・知的図面比較、GraphisoftのDesign Intelligence戦略とProject Aurora（次世代Archicad）、VectorworksのAIアシスタント・AI Visualizer、dRofus/dTwinのデータ連携、Solibriの品質管理AIなど。設計から施工、ビル管理までのフルライフサイクルにAIを適用する戦略を示した。\n\n【なぜ重要か】\n複数のBIMブランドを横断したAI統合戦略を公の場で示したことは、「各ツールがバラバラに動く」時代から「ブランド間でデータと知識が連携するAI基盤」に移行する姿勢を明確にしたものだ。エージェントベースのAIに言及したことは、将来的に「指示すれば設計・チェック・修正が自動化される」方向性への投資を示唆する。\n\n【日本への影響】\nArchicad（Graphisoft）やVectorworksは日本市場での導入が進んでおり、今回発表されたAI機能が日本語で利用できるようになるかが焦点となる。Project Aurora（次世代Archicad）はGraphisoft Japanを通じて国内ユーザーへの展開が見込まれる。BIMマネージャーやAEC企業のDX担当者は、今回の展示内容を自社ツール選定の参考情報として押さえておくべきだ。',
    xPostBody: '',
    japaneseSummary: '',
    postText: '',
  },
];

module.exports = { MANUAL_POSTS };
