/**
 * 記事選定とファクトチェックのテスト（外部API・ネットワークは使わない）。
 */

const test = require("node:test");
const assert = require("node:assert/strict");

const { buildSummarizeQueue, rankScore, freshnessFactor } = require("../selection.js");
const { checkArticles, checkHallucination, parseVerdict } = require("../hallucination-checker.js");
const { withoutSourceText, isNonArticle } = require("../news.js");
const { checkFactCheckBlocks } = require("../healthCheck.js");

const NOW = Date.parse("2026-12-12T00:00:00Z");
const daysAgo = (d) => new Date(NOW - d * 86400000).toISOString();
const cand = (title, source, relevanceScore, age) => ({ title, source, relevanceScore, pubDate: daysAgo(age) });

test("鮮度係数: 新着は1.0、60日で下限0.3、発行日不明は1.0", () => {
  assert.equal(freshnessFactor(daysAgo(0), NOW), 1);
  assert.equal(freshnessFactor(daysAgo(30), NOW), 0.5);
  assert.equal(freshnessFactor(daysAgo(90), NOW), 0.3);
  assert.equal(freshnessFactor("", NOW), 1);
});

test("選定: 新しいだけの記事より、価値の高い記事を先に翻訳する", () => {
  const queue = buildSummarizeQueue(
    [cand("新しいが薄い", "A", 6, 0), cand("少し前だが重要", "B", 14, 4)],
    { now: NOW }
  );
  assert.deepEqual(queue.map((a) => a.title), ["少し前だが重要", "新しいが薄い"]);
});

test("選定: 古い高得点記事は、新しい中程度の記事に負ける", () => {
  assert.ok(rankScore(cand("90日前", "A", 14, 90), NOW) < rankScore(cand("新着", "B", 7, 1), NOW));
});

test("選定: 同じ配信元は上限まで。溢れた分は捨てずに末尾へ", () => {
  const input = [
    cand("A1", "AEC Magazine", 10, 0),
    cand("A2", "AEC Magazine", 9, 0),
    cand("A3", "AEC Magazine", 8, 0),
    cand("J1", "国土交通省", 5, 0),
  ];
  const queue = buildSummarizeQueue(input, { now: NOW, perSource: 2 });
  assert.deepEqual(queue.map((a) => a.title), ["A1", "A2", "J1", "A3"]);
  assert.equal(input[0].title, "A1"); // 入力は変更しない
});

test("非記事: 雑誌の号告知は候補にしない", () => {
  assert.equal(isNonArticle({ title: "AEC Magazine November / December 2026" }), true);
  assert.equal(isNonArticle({ title: "AEC Magazine reviews Revit 2027" }), false);
});

test("parseVerdict: 形式が崩れた応答は null", () => {
  assert.deepEqual(parseVerdict('{"score":"high","flags":["x"],"reason":"r"}'), {
    score: "HIGH",
    flags: ["x"],
    reason: "r",
  });
  assert.equal(parseVerdict("判定できません"), null);
  assert.equal(parseVerdict('{"score":"MAYBE"}'), null);
});

const fakeClient = (reply) => ({
  messages: {
    create: async () => {
      if (reply instanceof Error) throw reply;
      return { content: [{ type: "text", text: reply }] };
    },
  },
});
const article = (title) => ({ title, titleJa: "見出し", bodyJa: "本文".repeat(10), sourceText: "source" });

test("ファクトチェック: HIGH と検証不能は公開しない（fail-closed）", async () => {
  const run = (client) => checkArticles([article("x")], { client, delayMs: 0 });

  const high = await run(fakeClient('{"score":"HIGH","flags":["価格は月額5万円"],"reason":"裏付けなし"}'));
  assert.equal(high.blocked.length, 1);

  const apiError = await run(fakeClient(new Error("overloaded")));
  assert.equal(apiError.blocked.length, 1);
  assert.equal(apiError.blocked[0].hallucinationRisk.score, "UNVERIFIED");

  const garbled = await run(fakeClient("no json here"));
  assert.equal(garbled.blocked.length, 1);

  const low = await run(fakeClient('{"score":"LOW","flags":[],"reason":"問題なし"}'));
  assert.equal(low.passed.length, 1);

  const medium = await run(fakeClient('{"score":"MEDIUM","flags":[],"reason":"やや誇張"}'));
  assert.equal(medium.passed.length, 1);
});

test("ファクトチェック: 公開本文と元記事テキストを照合に使う", async () => {
  let sentPrompt = "";
  const client = {
    messages: {
      create: async ({ messages }) => {
        sentPrompt = messages[0].content;
        return { content: [{ type: "text", text: '{"score":"LOW","flags":[],"reason":"ok"}' }] };
      },
    },
  };
  await checkHallucination(
    { title: "t", titleJa: "日本語見出し", bodyJa: "【背景】公開本文", sourceText: "ORIGINAL SOURCE TEXT", summary: "rss" },
    { client }
  );
  assert.ok(sentPrompt.includes("【背景】公開本文"));
  assert.ok(sentPrompt.includes("ORIGINAL SOURCE TEXT"));
});

test("元記事テキストは保存前に取り除く", () => {
  const stripped = withoutSourceText({ title: "t", sourceText: "copyrighted" });
  assert.deepEqual(stripped, { title: "t" });
});

test("ヘルスチェック: ファクトチェックの見送りを通知に載せる", () => {
  const warnings = [];
  checkFactCheckBlocks([{ titleJa: "記事A", score: "HIGH" }], warnings);
  assert.ok(warnings[0].includes("公開見送り 1件"));
  const none = [];
  checkFactCheckBlocks([], none);
  assert.equal(none.length, 0);
});
