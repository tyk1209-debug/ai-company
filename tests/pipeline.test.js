/**
 * パイプラインの「壊れ方」を再発させないための最小テスト。
 * 実行: npm test （外部API・ネットワークは使わない）
 */

const test = require("node:test");
const assert = require("node:assert/strict");

const { isTranslated, isNonArticle } = require("../news.js");
const { checkNewPosts, checkTopPostRotation, checkRemovedPosts } = require("../healthCheck.js");

const post = (link, titleJa = "見出し", pubDate = "2026-12-01T00:00:00Z") => ({
  link,
  title: link,
  titleJa,
  pubDate,
});

test("未翻訳の記事は公開対象にならない", () => {
  // summarizeArticles は翻訳枠外の記事を relevant:true・本文空で返す
  assert.equal(isTranslated({ relevant: true, titleJa: "", bodyJa: "" }), false);
  assert.equal(isTranslated({ titleJa: "見出し", bodyJa: "   " }), false);
  assert.equal(isTranslated({ titleJa: "見出し", bodyJa: "本文" }), true);
});

test("非記事ページを候補から外す", () => {
  assert.equal(isNonArticle({ title: "お問い合わせ完了" }), true);
  assert.equal(isNonArticle({ title: "" }), true);
  assert.equal(isNonArticle({ title: "Archicad 29 released" }), false);
});

test("新規0件が2回続いたら警告する", () => {
  const a = [post("a")];
  // 現在=前回=前々回（2回連続で新規無し）
  const warnings = [];
  checkNewPosts(a, [a, a, []], warnings);
  assert.ok(warnings.some((w) => w.includes("新規記事が")));
  // 前回の実行では新規があった → 1回目の0件なので警告しない
  const ok = [];
  checkNewPosts(a, [a, [], []], ok);
  assert.equal(ok.length, 0);
});

test("トップ記事が3回連続で同じなら警告する", () => {
  const a = [post("a")];
  const warnings = [];
  checkTopPostRotation(a, [a, a], warnings);
  assert.ok(warnings.some((w) => w.includes("トップ記事")));
});

test("公開済み記事の消失を検知する", () => {
  const warnings = [];
  checkRemovedPosts([post("a")], [post("a"), post("b")], warnings);
  assert.ok(warnings.some((w) => w.includes("消えている")));
});
