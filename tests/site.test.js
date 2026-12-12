/**
 * site/ の純粋関数と、分割後の構造ルールのテスト。
 * 実行: npm test （ファイル書き出し・ネットワークは使わない）
 */

const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const path = require('path');

const { slugify, excerpt, categoryLabel, categorySlug, escape, hashString, guideUrl } = require('../site/utils');
const { parseBodySections, isTableParagraphs } = require('../site/article/sections');
const { SITE_CSS } = require('../site/styles');
const { EXPLAINER_GUIDES, EXPLAINER_GUIDE_MAP } = require('../site/content/explainerGuides');

test('slugify: 英数字とハイフンだけの80文字以内', () => {
  assert.equal(slugify('Archicad 29: What’s New?'), 'archicad-29-whats-new');
  assert.equal(slugify('  --Revit__2026--  '), 'revit-2026');
  assert.ok(slugify('a'.repeat(200)).length <= 80);
});

test('escape: HTML特殊文字を実体参照にする', () => {
  assert.equal(escape('<a href="x">A&B</a>'), '&lt;a href=&quot;x&quot;&gt;A&amp;B&lt;/a&gt;');
  assert.equal(escape(null), '');
  assert.equal(escape(0), '');
});

test('excerpt: 【見出し】を除いてから切り詰める', () => {
  assert.equal(excerpt('【背景】Archicad は  BIM ソフト', 100), 'Archicad は BIM ソフト');
  assert.equal(excerpt('あいうえおかきくけこ', 5), 'あいうえお…');
  assert.equal(excerpt('', 5), '');
});

test('categoryLabel / categorySlug', () => {
  assert.equal(categoryLabel('BIM_AI'), 'BIM×AI');
  assert.equal(categoryLabel('UNKNOWN_CAT'), 'UNKNOWN_CAT');
  assert.equal(categoryLabel(undefined), 'AEC');
  assert.equal(categorySlug('BIM_ECOSYSTEM'), 'bim-ecosystem');
});

test('hashString: 決定的で32bit符号なし整数', () => {
  assert.equal(hashString('revit-2026'), hashString('revit-2026'));
  assert.notEqual(hashString('a'), hashString('b'));
  const h = hashString('slug');
  assert.ok(Number.isInteger(h) && h >= 0 && h <= 0xffffffff);
});

test('guideUrl', () => {
  assert.equal(guideUrl('bim'), './guides/bim.html');
  assert.equal(guideUrl('ifc', '..'), '../guides/ifc.html');
});

test('parseBodySections: 【】見出しとコロン見出しの両方を分解する', () => {
  const body = '導入文\n【背景】\n背景の段落\n【内容】本文が同じ行\n日本への影響：国内の論点';
  const sections = parseBodySections(body);
  assert.deepEqual(
    sections.map((s) => [s.label, s.paragraphs]),
    [
      [null, ['導入文']],
      ['背景', ['背景の段落']],
      ['内容', ['本文が同じ行']],
      ['日本への影響', ['国内の論点']],
    ]
  );
  assert.deepEqual(parseBodySections(''), []);
});

test('isTableParagraphs: パイプ区切りの行が2行以上で表とみなす', () => {
  assert.equal(isTableParagraphs(['| a | b |', '| 1 | 2 |']), true);
  assert.equal(isTableParagraphs(['| a | b |', '本文']), false);
});

test('基礎解説ガイド: 分割ファイルを連結した全件にslugがあり重複しない', () => {
  assert.equal(EXPLAINER_GUIDES.length, 17);
  const slugs = EXPLAINER_GUIDES.map((g) => g.slug);
  assert.equal(new Set(slugs).size, slugs.length);
  assert.equal(Object.keys(EXPLAINER_GUIDE_MAP).length, slugs.length);
});

test('共通CSS: 分割したCSSが先頭から末尾まで連結されている', () => {
  assert.ok(SITE_CSS.includes('/* ---- header ---- */'));
  assert.ok(SITE_CSS.includes('/* ---- responsive ---- */'));
  assert.ok(SITE_CSS.indexOf('/* ---- header ---- */') < SITE_CSS.indexOf('/* ---- responsive ---- */'));
});

test('site/ の各ファイルは800行以内', () => {
  const walk = (dir) =>
    fs.readdirSync(dir, { withFileTypes: true }).flatMap((e) =>
      e.isDirectory() ? walk(path.join(dir, e.name)) : [path.join(dir, e.name)]
    );
  const tooLong = walk(path.join(__dirname, '..', 'site'))
    .map((f) => [f, fs.readFileSync(f, 'utf8').split('\n').length])
    .filter(([, n]) => n > 800);
  assert.deepEqual(tooLong, []);
});
