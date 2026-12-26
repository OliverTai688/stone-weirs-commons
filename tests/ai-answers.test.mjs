import assert from "node:assert/strict";
import { afterEach, beforeEach, test } from "node:test";

const { POST: ask } = await import("../src/app/api/ask/route.ts");
const { admitsNotKnowing, showsPosition } = await import("../src/server/qa.ts");
const { resetLocalUsage } = await import("../src/server/ai/usage.ts");

let says; // what the stand-in AI replies
let sent;
globalThis.fetch = async (input, init) => {
  assert.equal(new URL(input).host, "ai.test");
  sent = JSON.parse(init.body);
  return Response.json({ content: [{ type: "text", text: says }] });
};
const jar = new Map();
globalThis.__request = { cookies: { get: (k) => (jar.has(k) ? { value: jar.get(k) } : undefined), set: (k, v) => jar.set(k, v) }, headers: new Headers({ "x-forwarded-for": "203.0.113.60" }) };
const askAi = async (question, answer) => {
  says = answer;
  return (await ask(new Request("http://site.test/api/ask", { method: "POST", body: JSON.stringify({ question, nodeSlugs: ["xinwu"] }) }))).json();
};

const saved = { ...process.env };
beforeEach(() => {
  resetLocalUsage();
  Object.assign(process.env, { ANTHROPIC_BASE_URL: "http://ai.test", ANTHROPIC_API_KEY: "fake-platform-key", APP_ENCRYPTION_KEY: "x".repeat(40) });
});
afterEach(() => {
  for (const k of ["ANTHROPIC_BASE_URL", "ANTHROPIC_API_KEY", "APP_ENCRYPTION_KEY"]) if (saved[k] === undefined) delete process.env[k]; else process.env[k] = saved[k];
});

test("AI 老實說紀錄沒有提到：顯示成資訊不足，不當成出錯", async () => {
  for (const [question, answer] of [
    ["石滬是誰蓋的？", "NOT_IN_RECORDS"],
    ["石滬是誰蓋的？", "根據提供的紀錄，沒有提到石滬的建造者，因此無法回答這個問題。"],
    ["石滬是誰蓋的？", "很抱歉，石滬是誰蓋的，紀錄中沒有相關資訊。[OB-01]"],
    ["Who built the stone weirs?", "I’m sorry. The provided records don’t say who built the stone weirs."],
  ]) {
    const r = await askAi(question, answer);
    assert.match(r.answer, /沒有足夠的資訊|not enough/, answer);
    assert.equal(r.aiError, undefined, answer);
    assert.equal(r.grounded, false);
    assert.deepEqual(r.citations, []);
    assert.equal(r.mode, "llm");
  }
});

test("AI 講了內容卻沒有出處：照樣擋下，內容不會出現", async () => {
  for (const [question, answer] of [
    ["石滬是誰蓋的？", "石滬是荷蘭人在三百年前蓋的。"],
    ["石滬是誰蓋的？", "紀錄沒有提到是誰蓋的，但一般認為是荷蘭人蓋的。"],
    ["石滬是誰蓋的？", "石滬是荷蘭人蓋的，紀錄沒有提到年代。"],
    ["石滬是什麼？", "石滬是荷蘭人留下的捕魚設施。[OB-99]"],
    ["Who built the stone weirs?", "The records do not say. Dutch sailors built them around 1700."],
  ]) {
    const r = await askAi(question, answer);
    assert.doesNotMatch(r.answer, /荷蘭|Dutch/);
    assert.match(r.aiError, /對不上紀錄|didn't match the records/, answer);
    assert.equal(r.mode, "demo");
  }
  assert.match((await askAi("石滬是什麼？", "石滬是捕魚設施。")).answer, /潮汐/, "紀錄裡有的，還是用紀錄回答");
});

test("AI 說紀錄裡沒有：紀錄答得到的就顯示紀錄，答不到的不並列論文的對照回答", async () => {
  for (const [question, has] of [["故事館以前是什麼地方？", /警察宿舍/], ["藻礁生長速度多快？", /1 公分/], ["What ingredients are in xianhaifan?", /garlic/], ["故事館以前是誰住的？", /警察宿舍/], ["石滬是什麼？", /捕魚/], ["故事館以前是社區中心嗎？", /警察宿舍/]])
    for (const answer of ["NOT_IN_RECORDS", "很抱歉，紀錄裡沒有提到。", "The records do not say."]) {
      const r = await askAi(question, answer);
      assert.match(r.answer, has, question);
      assert.equal(r.grounded, true);
      assert.ok(r.citations.length);
      assert.equal(r.aiError, undefined);
      assert.equal(r.mode, "demo");
    }
  for (const question of ["故事館門票多少錢？", "故事館以前的門票多少錢？", "藻礁為什麼長得慢？", "石滬是誰蓋的？", "How many Hakka words for stone weir are there?", "鹹醢飯要放多少鹽？"])
    for (const answer of ["NOT_IN_RECORDS", "石滬是荷蘭人蓋的。"]) {
      const r = await askAi(question, answer);
      assert.equal(r.grounded, false, question);
      assert.equal(r.baseline, undefined, question);
    }
});

test("AI 的回答裡有像座標的數字：不顯示，改用紀錄回答", async () => {
  for (const numbers of ["24.9999, 121.9999", "24.99、121.99", "北緯24度59分、東經121度59分", "北緯二十四度", "24°59′N 121°59′E", "緯度約 24.9", "２４．９９９９", "25N, 121E", "latitude 24.9", "二十四點九九", "249999, 2769999", "N24 58.2 E121 01.5", "24.97 度、121.01 度", "24.97 跟 121.01", "x=250123 y=2762345", "24 點 97、121 點 01", "7QQ2X2C4+XX", "https://maps.app.goo.gl/abc123", "永安漁港北邊大約三百公尺"]) {
    const r = await askAi("石滬是什麼？", `石滬是捕魚的石造構造，位置在 ${numbers}。[OB-01]`);
    assert.ok(!r.answer.includes(numbers), numbers);
    assert.match(r.answer, /潮汐/, numbers);
    assert.equal(r.mode, "demo", numbers);
    const none = await askAi("石滬是誰蓋的？", `在 ${numbers} 的人蓋的。[OB-01]`);
    assert.ok(!none.answer.includes(numbers), numbers);
    assert.equal(none.grounded, false, numbers);
  }
  for (const numbers of ["N24 58.2 E121 01.5", "在 24.97 度、121.01 度", "24.97 跟 121.01", "x=250123 y=2762345", "24 點 97、121 點 01", "Plus code 7QQ2X2C4+XX", "https://goo.gl/maps/abc123"]) assert.ok(showsPosition(numbers), numbers);
  for (const fine of ["藻礁每 10 年長 1 公分，也就是每年約 0.1 公分。[OB-02]", "民國 110 年（2021 年）改建，前身是 30 幾年前的警察宿舍。[PL-03]", "The report is about 4,000 characters long and dates the 1980s building [PL-03].", "It is catalogued as E22 and E73. [OB-01]"]) assert.ok(!showsPosition(fine), fine);
});

test("問座標不會送給 AI，問的是哪裡都一樣", async () => {
  sent = undefined;
  for (const question of ["故事館的精確座標是多少？", "藻礁的GPS座標？", "石滬遺構點位在哪？", "What are the coordinates of the Story Hall?",
    "可以給我石滬在 Google 地圖上的定位嗎？", "導航要設哪裡才到得了石滬？", "藻礁的準確地點在哪？", "What's the precise location of the algal reef?", "石滬的地圖連結？", "Can you drop me a map pin for the weirs?", "What is the plus code of the weir?", "Give me the weir's position in decimal degrees", "How do I navigate to the weirs?"]) {
    const r = await askAi(question, "24.9999, 121.9999 [OB-01]");
    assert.match(r.answer, /精確座標不公開|never disclosed/, question);
    assert.equal(r.baseline, undefined);
  }
  assert.equal(sent, undefined);
  for (const question of ["Who coordinates the volunteers?", "誰在協調志工？", "石滬的文化定位是什麼？", "How did fishers navigate the tide?"]) assert.equal((await askAi(question, "NOT_IN_RECORDS")).guard, undefined, question);
});

test("回答只說是不是 AI，不帶公司和模型名稱", async () => {
  const r = await askAi("石滬是什麼？", "石滬是捕魚的石造構造。[OB-01]");
  assert.deepEqual(r.engine, { kind: "llm", source: "platform" });
  assert.doesNotMatch(JSON.stringify(r), /anthropic|claude/i);
});

test("AI 附上出處的回答照常顯示，也讀得到紀錄之間的關聯", async () => {
  const r = await askAi("故事館在哪裡？", "故事館在桃園市新屋區。[PL-03]");
  assert.equal(r.mode, "llm");
  assert.equal(r.grounded, true);
  assert.deepEqual(r.citations.map((c) => c.id), ["PL-03"]);
  assert.match(sent.messages[0].content, /Located in: 桃園市新屋區/);
});

test("分得出「不知道」和「有講內容」", () => {
  for (const t of ["紀錄沒有提到石滬是誰蓋的。", "目前的紀錄未記載石滬的數量。", "資料不足以回答這個問題。", "There is no information about this in the records.", "The records don't specify how many weirs there are. I cannot answer this question."]) assert.ok(admitsNotKnowing(t), t);
  for (const t of ["", "石滬利用潮汐捕魚。", "石滬用石頭砌成，不需要漁網。", "紀錄沒有提到。石滬大約有三百年歷史。", "The records do not say, but Dutch sailors probably built them."]) assert.ok(!admitsNotKnowing(t), t);
});

test("看不懂的內容回 400", async () => {
  const { POST: interview } = await import("../src/app/api/interview/route.ts");
  for (const route of [ask, interview])
    for (const body of ["", "hello", "null", "[]", "3", '{"question":""}', '{"question":["石滬"]}', '{"turns":"x"}', '{"question":"石滬","nodeSlugs":"xinwu"}'])
      assert.equal((await route(new Request("http://site.test/api", { method: "POST", body }))).status, 400, body);
});

test("AI 附了出處、內容卻不在那筆紀錄裡：不照登，改顯示紀錄原文", async () => {
  for (const [question, answer, wrong, has] of [
    ["藻礁一般多大年紀才長一公分，速度快嗎？", "藻礁每年長 5 公分。[OB-02]", /5 公分/, null],
    ["石滬是什麼？", "三百年前荷蘭人蓋的，一共有 99 座。[OB-01]", /荷蘭|99/, /潮汐/],
    ["故事館是哪一年改建的？", "故事館在 2012 年改建。[PL-03]", /2012/, /2021/],
    ["故事館以前是社區中心嗎？", "是的，以前是社區中心。[PL-03]", /社區中心/, /^紀錄寫的是：.*警察宿舍/],
    ["這篇報導是誰寫的？", "報導的作者是王小明。[X-AC-AUTHOR]", /王小明/, /戚文芬/],
    ["Who takes care of the weirs?", "The city government manages the weirs. [X-AC-ASSOC]", /government/, /association/],
    ["石滬是誰蓋的？", "大約是清朝的漁民蓋的。[OB-01]", /清朝/, null],
  ]) {
    const r = await askAi(question, answer);
    assert.doesNotMatch(r.answer, wrong, question);
    assert.equal(r.mode, "demo", question);
    if (has) assert.match(r.answer, has, question);
    if (has) assert.match(r.aiError, /對不上紀錄|didn't match the records/, question);
  }
});

test("旁邊有論文的對照回答時，綠卡一定是紀錄原文，兩張卡不會矛盾", async () => {
  sent = undefined;
  for (const [question, answer, has] of [["故事館以前是什麼地方？", "故事館以前是一間廟。[PL-03]", /警察宿舍/], ["藻礁一年長多少？", "藻礁每年長 5 公分。[OB-02]", /每 10 年 1 公分/], ["鹹醢飯的材料有哪些？", "鹹醢飯用鹽、蒜、米酒和醬油調味。[OB-04]", /鹽、蒜與米酒/], ["石滬的客家話是什麼？", "客家人叫它魚塭。[OB-01]", /石塭/]]) {
    const r = await askAi(question, answer);
    assert.ok(r.baseline, question);
    assert.match(r.answer, has, question);
    assert.equal(r.mode, "demo");
    assert.equal(r.aiError, undefined);
  }
  assert.equal(sent, undefined);
});

test("建議題直接用紀錄回答：不問 AI，AI 亂答過也不會留下來", async () => {
  const { demoQuestions } = await import("../src/data/xinwu.ts");
  sent = undefined;
  for (const q of Object.values(demoQuestions).flat())
    for (const typed of [q, ` ${q.replace(/[?？]$/, "")} `]) {
      const r = await askAi(typed, "故事館以前是一間廟。[PL-03]");
      assert.doesNotMatch(r.answer, /廟/, typed);
      assert.equal(r.grounded, true, typed);
      assert.equal(r.mode, "demo", typed);
      assert.equal(r.aiError, undefined, typed);
    }
  assert.equal(sent, undefined);
});

test("說到鹹醢飯的材料，都附一句紀錄不一定列出全部", async () => {
  for (const [question, answer] of [["鹹醢飯用哪些材料？", ""], ["鹹醢飯有花生嗎？", "NOT_IN_RECORDS"], ["鹹醢飯是什麼？", "鹹醢飯是用鹽、蒜和米酒做的保存食物。[OB-04]"]]) assert.match((await askAi(question, answer)).answer, /紀錄不一定列出全部材料。$/, question);
  assert.match((await askAi("Does xianhaifan contain peanuts?", "NOT_IN_RECORDS")).answer, /may not list every ingredient\.$/);
  assert.doesNotMatch((await askAi("石滬是什麼？", "NOT_IN_RECORDS")).answer, /全部材料/);
});
