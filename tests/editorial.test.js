/**
 * 記事選定とファクトチェックのテスト（外部API・ネットワークは使わない）。
 */

const test = require("node:test");
const assert = require("node:assert/strict");

const { planSelection, findDominantSources, isExhausted, updateHistory, rankScore, freshnessFactor } = require("../selection.js");
const { scoreArticle } = require("../scoreNews.js");
const { createStoryComparer } = require("../storyMatch.js");
const { arrangeForHome } = require("../site/homeSelection.js");
const { checkArticles, checkHallucination, parseVerdict } = require("../hallucination-checker.js");
const { withoutSourceText, isNonArticle, checkWithRevision } = require("../news.js");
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
  const { primary: queue } = planSelection(
    [cand("新しいが薄い", "A", 6, 0), cand("少し前だが重要", "B", 14, 4)],
    { now: NOW }
  );
  assert.deepEqual(queue.map((a) => a.title), ["少し前だが重要", "新しいが薄い"]);
});

test("選定: 古い高得点記事は、新しい中程度の記事に負ける", () => {
  assert.ok(rankScore(cand("90日前", "A", 14, 90), NOW) < rankScore(cand("新着", "B", 7, 1), NOW));
});

test("選定: 同じ配信元は上限まで。溢れた分は今回扱わない", () => {
  const input = [
    cand("A1", "AEC Magazine", 10, 0),
    cand("A2", "AEC Magazine", 9, 0),
    cand("A3", "AEC Magazine", 8, 0),
    cand("J1", "国土交通省", 5, 0),
  ];
  const { primary, deferred } = planSelection(input, { now: NOW, perSource: 2 });
  assert.deepEqual(primary.map((a) => a.title), ["A1", "A2", "J1"]);
  assert.deepEqual(deferred.map((a) => a.title), ["A3"]);
  assert.equal(input[0].title, "A1"); // 入力は変更しない
});

test("選定: 直近の掲載を独占する配信元は1回1件に絞る", () => {
  const recentPosts = Array.from({ length: 30 }, (_, i) => ({
    source: i < 20 ? "AEC Magazine" : `S${i}`,
    pubDate: daysAgo(i),
  }));
  assert.deepEqual(findDominantSources(recentPosts), ["AEC Magazine"]);
  const { primary } = planSelection(
    [cand("A1", "AEC Magazine", 10, 0), cand("A2", "AEC Magazine", 9, 0), cand("J1", "B", 6, 0), cand("J2", "B", 6, 0)],
    { now: NOW, recentPosts }
  );
  assert.deepEqual(primary.map((a) => a.title), ["A1", "J1", "J2"]);
});

test("選定: 無関係と判定した記事は再挑戦しない。校閲落ちは2回まで", () => {
  const a = { title: "無関係", link: "https://x/a", relevant: false, rejectReason: "irrelevant" };
  const b = { title: "校閲落ち", link: "https://x/b", hallucinationRisk: { score: "HIGH" } };
  const once = updateHistory({}, { summarized: [a], blocked: [b], now: NOW });
  assert.equal(isExhausted(a, once), true);
  assert.equal(isExhausted(b, once), false);
  const twice = updateHistory(once, { summarized: [], blocked: [b], now: NOW });
  assert.equal(isExhausted(b, twice), true);
  // 同じURLを共有する別の更新（国交省など）は巻き込まない
  assert.equal(isExhausted({ ...a, title: "別の更新" }, once), false);
});

test("選定: API障害は落選として数えない。検証不能は4回で打ち切る。古い記録は捨てる", () => {
  const apiError = { title: "a", link: "l1", relevant: false, rejectReason: "api_error" };
  const unverified = { title: "b", link: "l2", hallucinationRisk: { score: "UNVERIFIED" } };
  const old = { "l3|c": { outcome: "irrelevant", attempts: 1, lastTriedAt: daysAgo(200) } };
  assert.deepEqual(updateHistory(old, { summarized: [apiError], blocked: [], now: NOW }), {});
  let history = {};
  for (let i = 0; i < 3; i++) history = updateHistory(history, { summarized: [], blocked: [unverified], now: NOW });
  assert.equal(isExhausted(unverified, history), false);
  history = updateHistory(history, { summarized: [], blocked: [unverified], now: NOW });
  assert.equal(isExhausted(unverified, history), true);
});

test("同一ニュース: 別媒体の同じ出来事は1本だけ扱う", () => {
  const a = { ...cand("Chaos acquires Finch to expand into AI", "AEC Magazine", 9, 3) };
  const b = { ...cand("Chaos buys Finch, enters AEC market", "Architosh", 8, 0) };
  const c = { ...cand("Autodesk Forma for small firms", "Architosh", 7, 0) };
  const isSameStory = createStoryComparer([a, b, c]);
  assert.equal(isSameStory(a, b), true);
  assert.equal(isSameStory(a, c), false);
  assert.equal(isSameStory(a, { ...b, pubDate: daysAgo(60) }), false);
  assert.equal(isSameStory(a, { ...b, source: "AEC Magazine" }), false);
  const { primary } = planSelection([a, b, c], { now: NOW, isSameStory });
  assert.deepEqual(primary.map((x) => x.title), [a.title, c.title]);
});

test("採点: 配信元名やRSSの定型文はキーワード加点にならない", () => {
  const vr = scoreArticle({
    title: "Meta unveils lightweight VR Glasses",
    summary: "A new headset. The post Meta unveils lightweight VR Glasses appeared first on AEC Magazine.",
    source: "AEC Magazine",
    pubDate: "",
  });
  assert.equal(vr.relevanceScore, 3); // 媒体加点のみ
  const real = scoreArticle({ title: "Open source takes aim at Revit", summary: "BIM", source: "AEC Magazine", pubDate: "" });
  assert.ok(real.relevanceScore >= 6);
});

test("採点: 日本語の実務記事が閾値に届く", () => {
  const a = scoreArticle({ title: "図面特化AIと住宅積算のプロが数量拾いを代行", summary: "", source: "ITmedia BUILT", pubDate: "" });
  assert.ok(a.relevanceScore >= 6);
});

test("トップページ: 1配信元の上限を守り、全記事を重複なく残す", () => {
  const posts = Array.from({ length: 40 }, (_, i) => ({
    title: `p${i}`, source: i % 4 === 0 ? `S${i % 3}` : "AEC Magazine", pubDate: daysAgo(i),
  }));
  const arranged = arrangeForHome(posts, 13);
  const first = arranged.slice(0, 13);
  assert.ok(first.filter((p) => p.source === "AEC Magazine").length <= 5);
  assert.equal(new Set(arranged).size, 40);
  const ms = (list) => list.map((p) => Date.parse(p.pubDate));
  assert.deepEqual(ms(first), [...ms(first)].sort((a, b) => b - a));
  assert.deepEqual(ms(arranged.slice(13)), [...ms(arranged.slice(13))].sort((a, b) => b - a));
});

test("トップページ: 他の配信元が足りなければ新しい順で埋める", () => {
  const posts = Array.from({ length: 20 }, (_, i) => ({ title: `p${i}`, source: "A", pubDate: daysAgo(i) }));
  assert.deepEqual(arrangeForHome(posts, 13), posts);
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

test("ファクトチェック: HIGH は1回だけ書き直し、再検証に通ったものだけ公開する", async () => {
  const items = ["直る", "直らない", "最初から良い", "検証不能"].map((title) => ({ title, link: title, bodyJa: "初稿" }));
  const scoreOf = (a) => {
    if (a.title === "最初から良い") return "LOW";
    if (a.title === "検証不能") return "UNVERIFIED";
    return a.title === "直る" && a.bodyJa === "改稿" ? "LOW" : "HIGH";
  };
  const check = async (list) => {
    const scored = list.map((a) => ({ ...a, hallucinationRisk: { score: scoreOf(a) } }));
    return {
      passed: scored.filter((a) => a.hallucinationRisk.score === "LOW"),
      blocked: scored.filter((a) => a.hallucinationRisk.score !== "LOW"),
    };
  };
  const revisedTitles = [];
  const revise = async (a) => {
    revisedTitles.push(a.title);
    return { ...a, bodyJa: "改稿" };
  };
  const { passed, blocked } = await checkWithRevision(items, { check, revise });
  assert.deepEqual(passed.map((a) => a.title), ["直る", "最初から良い"]);
  assert.equal(passed[0].bodyJa, "改稿");
  assert.deepEqual(blocked.map((a) => a.title).sort(), ["検証不能", "直らない"].sort());
  assert.deepEqual(revisedTitles, ["直る", "直らない"]);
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
