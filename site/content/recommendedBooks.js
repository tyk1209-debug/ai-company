'use strict';

const RECOMMENDED_BOOKS = {
  REVIT: [
    {
      title: 'はじめてのAutodesk Revit＆Revit LT [Revit/Revit LT 2026対応]',
      description: 'Revit 2026 / Revit LT 2026に対応した入門書です。これから操作を学ぶ方や、基本を整理し直したい方に向いています。',
      url: 'https://amzn.to/3QpB1Ja',
    },
    {
      title: '3Dconnexion 3D CAD マウス SpaceMouse Wireless',
      description: '3D CADやBIMの視点操作を快適にしたい方向けの定番デバイスです。Revitや3Dモデルの閲覧・調整を効率化したい読者に向いています。',
      url: 'https://amzn.to/4cukegM',
    },
  ],
  BIM_ECOSYSTEM: [
    {
      title: 'Archicad28ではじめるBIM設計入門[基本・実施設計編]',
      description: 'ArchicadでBIM設計を始めたい方向けの入門書です。基本設計から実施設計までの流れを押さえやすい一冊です。',
      url: 'https://amzn.to/4tCIdjL',
    },
    {
      title: '基本から学ぶ 測量技術者のための ドローンによる写真測量とレーザ測量',
      description: 'ドローン写真測量とレーザ測量の基礎を学びたい方向けの一冊です。現場DXや3D計測に関心のある読者に向いています。',
      url: 'https://amzn.to/4veruET',
    },
    {
      title: 'ファシリティマネジメントのためのBIM要件定義',
      description: '維持管理やFMの視点からBIM要件を整理したい方向けの一冊です。運用段階まで含めたBIM活用を考える読者に向いています。',
      url: 'https://amzn.to/4cg9ZLX',
    },
    {
      title: 'Meta Quest 3（512GB）',
      description: '3Dモデルのレビューや空間体験、VR活用の検証に向いたデバイスです。BIMやデジタルツインの可視化を試したい読者に向いています。',
      url: 'https://amzn.to/41jGEuQ',
    },
  ],
  AI_DX: [
    {
      title: 'ゼネコン5.0: SDGs、DX時代の建設業の経営戦略',
      description: '建設業のDX、SDGs、経営変革を俯瞰した一冊です。建設会社のデジタル化や事業戦略に関心のある読者に向いています。',
      url: 'https://amzn.to/4tAYxl5',
    },
    {
      title: 'ロジクール MX MASTER 3S Bluetooth Edition',
      description: '長時間のリサーチや資料作成、複数アプリをまたぐ実務に向いた高機能マウスです。BIM・建設DXの情報収集や日々の制作環境を整えたい読者に向いています。',
      url: 'https://amzn.to/4dyYBNu',
    },
    {
      title: 'Core i7 13700F / RTX4070 / メモリ32GB / SSD 1TB デスクトップPC',
      description: 'BIM、可視化、軽めのAIワークロードまで視野に入れた実務向け構成です。社内検証や制作環境をまとめて整えたい読者に向いています。',
      url: 'https://amzn.to/4cfUpjf',
    },
    {
      title: 'LG ウルトラワイドモニター 34WR50QK-B 34インチ / 3440×1440',
      description: '図面、BIMモデル、資料を横並びで見たい方向けのウルトラワイドモニターです。設計レビューや情報整理の作業効率を上げたい読者に向いています。',
      url: 'https://amzn.to/4twaMPC',
    },
    {
      title: 'Herman Miller セイルチェア',
      description: '長時間のモデリングやレビュー、資料作成が続く実務環境を整えたい方向けの定番チェアです。制作環境全体の快適性を重視する読者に向いています。',
      url: 'https://amzn.to/47NR4Xk',
    },
  ],
  OTHER: [
    {
      title: 'Core i7 12700F / RTX4070 / メモリ32GB / SSD 1TB デスクトップPC',
      description: 'BIMやレンダリング、日常的なAI活用までを1台でこなしたい方向けのデスクトップ構成です。ワークステーション導入を比較中の読者に向いています。',
      url: 'https://amzn.to/41QMXWS',
    },
    {
      title: 'NVIDIA GeForce RTX 4090 24GB Founders Edition',
      description: 'GPUメモリが重要になるレンダリングや可視化、重めの生成AI処理を見据える方向けのハイエンドGPUです。VRAM重視で環境を組みたい読者に向いています。',
      url: 'https://amzn.to/4bV2GKz',
    },
  ],
  GLOOBE: [
    {
      title: '企画設計からモデリング・確認申請図面までこれ一冊！ GLOOBE ArchitectではじめるBIM活用入門',
      description: 'GLOOBE ArchitectでBIM活用を始めたい方向けの実務入門書です。企画設計から確認申請図面まで一連の流れを学べます。',
      url: 'https://amzn.to/3PQRhD2',
    },
  ],
  ARCHICAD: [
    {
      title: 'Archicad28ではじめるBIM設計入門[基本・実施設計編]',
      description: 'ArchicadでBIM設計を始めたい方向けの入門書です。基本設計から実施設計までの流れを体系的に学べます。',
      url: 'https://amzn.to/4tCIdjL',
    },
    {
      title: 'ファシリティマネジメントのためのBIM要件定義',
      description: 'Archicadで蓄積したBIMデータを維持管理・FM段階へつなげたい方向けの実務書です。openBIMとの連携も含めて整理できます。',
      url: 'https://amzn.to/4cg9ZLX',
    },
  ],
  BIM_AI: [
    {
      title: 'ゼネコン5.0: SDGs、DX時代の建設業の経営戦略',
      description: '建設業へのAI・DX導入と事業変革を経営と現場の両面から読み解きたい方向けの書籍です。',
      url: 'https://amzn.to/4tAYxl5',
    },
    {
      title: 'Core i7 13700F / RTX4070 / メモリ32GB / SSD 1TB デスクトップPC',
      description: 'BIM処理や軽めのAI検証まで視野に入れた実務向け構成です。ローカルでAIを動かしたい読者にも対応できます。',
      url: 'https://amzn.to/4cfUpjf',
    },
  ],
};

module.exports = { RECOMMENDED_BOOKS };
