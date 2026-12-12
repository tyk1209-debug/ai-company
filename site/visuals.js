'use strict';

const fs = require('fs');
const path = require('path');
const { SITE_URL, ROOT_DIR } = require('./config');
const { hashString } = require('./utils');

// ---- index page -------------------------------------------------------------

// カテゴリ別サムネイル画像マップ（画像があれば優先、なければグラデ）
const THUMB_IMAGES = {
  REVIT: './assets/Cyclone-3DR-BIM-Analysis-1600x856-06.jpg',
  ARCHICAD: './assets/Archicad用.png',
  BIM_ECOSYSTEM: './assets/未来の建設技術とBIM.png',
  BIM_AI: './assets/csm_KI_Bau_2a4ab20acc.jpg',
  CONSTRUCTION_TECH: './assets/csm_KI_Bau_2a4ab20acc.jpg',
  AI_DX: './assets/blue-ai-digital-cube.jpg',
  AI: './assets/blue-ai-digital-cube.jpg',
  DIGITAL_TWIN: './assets/Arups__Digital_Twins_of_Water_Cube_Pilot_PMlBC2aLE.jpeg',
  IFC: './assets/blueprint3_smart_cities_Adobe_rt.jpg',
  GIS: './assets/blueprint3_smart_cities_Adobe_rt.jpg',
};

const THUMB_GRADIENTS = {
  REVIT: 'linear-gradient(135deg, rgba(30,58,95,0.55) 0%, rgba(14,165,233,0.55) 100%)',
  ARCHICAD: 'linear-gradient(135deg, rgba(15,23,42,0.62) 0%, rgba(37,99,235,0.52) 100%)',
  BIM_AI: 'linear-gradient(135deg, rgba(45,27,105,0.55) 0%, rgba(124,58,237,0.55) 100%)',
  AI_DX: 'linear-gradient(135deg, rgba(45,27,105,0.55) 0%, rgba(139,92,246,0.55) 100%)',
  AI: 'linear-gradient(135deg, rgba(45,27,105,0.55) 0%, rgba(167,139,250,0.55) 100%)',
  IFC: 'linear-gradient(135deg, rgba(30,58,95,0.55) 0%, rgba(6,182,212,0.55) 100%)',
  GLOOBE: 'linear-gradient(135deg, #1a3a2a 0%, #059669 100%)',
  DIGITAL_TWIN: 'linear-gradient(135deg, rgba(15,41,66,0.45) 0%, rgba(59,130,246,0.45) 100%)',
  CONSTRUCTION_TECH: 'linear-gradient(135deg, rgba(45,27,105,0.45) 0%, rgba(124,58,237,0.45) 100%)',
  GIS: 'linear-gradient(135deg, rgba(30,58,95,0.55) 0%, rgba(2,132,199,0.55) 100%)',
  SUSTAINABILITY: 'linear-gradient(135deg, #0a3020 0%, #16a34a 100%)',
  BIM_ECOSYSTEM: 'linear-gradient(135deg, rgba(30,58,95,0.55) 0%, rgba(59,130,246,0.55) 100%)',
};

function resolveVisualKey(catKey, item = null) {
  const fallback = (catKey || 'OTHER').toUpperCase();
  if (fallback && fallback !== 'OTHER') {
    return fallback;
  }
  const haystack = [
    item?.slug,
    item?.title,
    item?.titleJa,
    item?.source,
    ...(item?.tags || []),
  ].filter(Boolean).join(' ').toLowerCase();

  if (
    haystack.includes('archicad') ||
    haystack.includes('graphisoft') ||
    haystack.includes('bimx')
  ) {
    return 'ARCHICAD';
  }

  return fallback;
}

function thumbStyle(catKey, base = '.', item = null) {
  const visualKey = resolveVisualKey(catKey, item);
  const img = THUMB_IMAGES[visualKey];
  const grad = THUMB_GRADIENTS[visualKey] || 'linear-gradient(135deg, rgba(30,58,95,0.7) 0%, rgba(37,99,235,0.7) 100%)';
  if (img) {
    if (visualKey === 'ARCHICAD') {
      return `background: url('${img.replace('./assets/', base + '/assets/')}') top center/cover no-repeat;`;
    }
    return `background: ${grad}, url('${img.replace('./assets/', base + '/assets/')}') center/cover no-repeat;`;
  }
  // プレースホルダー画像
  return `background: ${grad}, url('${base}/assets/Getting-real-about-technology-part-1.webp') center/cover no-repeat;`;
}

function heroThumbStyle(catKey, base = '.', item = null) {
  const visualKey = resolveVisualKey(catKey, item);
  const img = THUMB_IMAGES[visualKey];
  const grad = 'linear-gradient(135deg, rgba(7,15,30,0.82) 0%, rgba(15,42,74,0.78) 52%, rgba(12,32,60,0.84) 100%)';
  if (img) {
    if (visualKey === 'ARCHICAD') {
      return `background: linear-gradient(135deg, rgba(7,15,30,0.42) 0%, rgba(15,42,74,0.36) 52%, rgba(12,32,60,0.44) 100%), url('${img.replace('./assets/', base + '/assets/')}') top center/cover no-repeat;`;
    }
    return `background: ${grad}, url('${img.replace('./assets/', base + '/assets/')}') center/cover no-repeat;`;
  }
  return `background: ${grad}, url('${base}/assets/Getting-real-about-technology-part-1.webp') center/cover no-repeat;`;
}

// OGP画像は /og/ 配下にASCIIファイル名で複製して配信する。
// 旧robots.txtが /assets/ をDisallowしており、X等のクローラーが古いrobotsキャッシュを
// 参照している間は /assets/ の画像を取得できないため、別パスで回避する。
const OG_IMAGE_FILES = {
  SITE: { src: './assets/og-image.png', out: 'site.png' },
  REVIT: { src: './assets/Cyclone-3DR-BIM-Analysis-1600x856-06.jpg', out: 'revit.jpg' },
  ARCHICAD: { src: './assets/Archicad用.png', out: 'archicad.png' },
  BIM_ECOSYSTEM: { src: './assets/未来の建設技術とBIM.png', out: 'bim-ecosystem.png' },
  BIM_AI: { src: './assets/csm_KI_Bau_2a4ab20acc.jpg', out: 'bim-ai.jpg' },
  CONSTRUCTION_TECH: { src: './assets/csm_KI_Bau_2a4ab20acc.jpg', out: 'bim-ai.jpg' },
  AI_DX: { src: './assets/blue-ai-digital-cube.jpg', out: 'ai-dx.jpg' },
  AI: { src: './assets/blue-ai-digital-cube.jpg', out: 'ai-dx.jpg' },
  DIGITAL_TWIN: { src: './assets/Arups__Digital_Twins_of_Water_Cube_Pilot_PMlBC2aLE.jpeg', out: 'digital-twin.jpg' },
  IFC: { src: './assets/blueprint3_smart_cities_Adobe_rt.jpg', out: 'ifc.jpg' },
  GIS: { src: './assets/blueprint3_smart_cities_Adobe_rt.jpg', out: 'ifc.jpg' },
  DEFAULT: { src: './assets/Getting-real-about-technology-part-1.webp', out: 'default.webp' },
};

const DEFAULT_OG_IMAGE = `${SITE_URL}/og/site.png`;

// カテゴリごとのOGP画像プール。写真1枚だとシェアカードが全部同じ絵になるため、
// 自作の作図系ビジュアル（tools/generateOgSvgs.js で生成）を混ぜて記事ごとに出し分ける。
// 追加/更新手順は docs/OG_IMAGES.md を参照。
const OG_IMAGE_POOLS = {
  REVIT: ['revit.jpg', 'revit-2.png', 'revit-3.png'],
  ARCHICAD: ['archicad.png', 'archicad-2.png', 'archicad-3.png', 'archicad-4.png'],
  BIM_ECOSYSTEM: ['bim-ecosystem.png', 'bim-ecosystem-2.png', 'bim-ecosystem-3.png', 'bim-ecosystem-4.png'],
  BIM_AI: ['bim-ai.jpg', 'bim-ai-2.png', 'bim-ai-3.png'],
  CONSTRUCTION_TECH: ['bim-ai.jpg', 'bim-ai-2.png', 'bim-ai-3.png'],
  AI_DX: ['ai-dx.jpg', 'ai-dx-2.png', 'ai-dx-3.png'],
  AI: ['ai-dx.jpg', 'ai-dx-2.png', 'ai-dx-3.png'],
  DIGITAL_TWIN: ['digital-twin.jpg', 'digital-twin-2.png'],
  IFC: ['ifc.jpg', 'ifc-2.png'],
  GIS: ['ifc.jpg', 'ifc-2.png'],
  GLOOBE: ['gloobe-1.png'],
  DEFAULT: ['site.png', 'default-2.png', 'default-3.png'],
};

function generateOgImages() {
  const ogDir = path.join(ROOT_DIR, 'og');
  if (!fs.existsSync(ogDir)) fs.mkdirSync(ogDir);
  const copied = new Set();
  for (const { src, out } of Object.values(OG_IMAGE_FILES)) {
    if (copied.has(out)) continue;
    fs.copyFileSync(path.join(ROOT_DIR, src), path.join(ogDir, out));
    copied.add(out);
  }
  console.log(`[generateSite] Generated og/ images (${copied.size} files)`);

  // プール内のファイルが実在するか検証する。欠けたままだとシェアカードが壊れるので早期に気付きたい。
  const missing = [...new Set(Object.values(OG_IMAGE_POOLS).flat())]
    .filter((file) => !fs.existsSync(path.join(ogDir, file)));
  if (missing.length > 0) {
    console.warn(`[generateSite] WARNING: og/ に存在しない画像がプールに含まれています: ${missing.join(', ')}`);
  }
}

// OGP用: カテゴリのプールから記事ごとに1枚選んだ絶対URL（SNSシェアカードに表示される）
function heroOgImageUrl(catKey, item = null) {
  const visualKey = resolveVisualKey(catKey, item);
  const pool = OG_IMAGE_POOLS[visualKey] || OG_IMAGE_POOLS.DEFAULT;
  const seed = item?.slug || item?.titleJa || item?.title || '';
  const file = pool[hashString(String(seed)) % pool.length];
  return `${SITE_URL}/og/${file}`;
}

module.exports = { THUMB_IMAGES, THUMB_GRADIENTS, resolveVisualKey, thumbStyle, heroThumbStyle, OG_IMAGE_FILES, DEFAULT_OG_IMAGE, OG_IMAGE_POOLS, generateOgImages, heroOgImageUrl };
