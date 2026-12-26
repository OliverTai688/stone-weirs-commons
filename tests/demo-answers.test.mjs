import assert from "node:assert/strict";
import { afterEach, beforeEach, test } from "node:test";

const { POST: ask } = await import("../src/app/api/ask/route.ts");
const { PLATFORM_LIMITS, resetLocalUsage } = await import("../src/server/ai/usage.ts");
const { baselineAnswers, xinwuEntities } = await import("../src/data/xinwu.ts");
const { GUESS, GUESS_NOT, HAS, NOT } = await import("./question-table.mjs");

// [question, what the answer must contain]; null = the records don't say, so the answer must admit it.
export const TABLE = {
  "zh-Hant": [
    ["石滬是什麼？", /捕魚/], ["石滬是誰在管理？", /協會/], ["客家人怎麼稱呼石滬？", /石塭/], ["石滬故事館以前是做什麼用的？", /警察宿舍/],
    ["故事館是哪一年改建的？", /2021/], ["藻礁長得多快？", /1 公分/], ["鹹醢飯用哪些材料？", /米酒/], ["流水來是什麼意思？", /漲潮/],
    ["石滬是誰蓋的？", null], ["是誰建造的？", null], ["誰發明了石滬？", null], ["新屋總共有幾口石滬？", null],
    ["石滬幾歲了？", null], ["哪個朝代蓋的？", null], ["怎麼蓋的？", null],
  ],
  en: [
    ["What is a stone weir?", /catch fish/], ["Who manages the stone weirs?", /association/], ["What do the Hakka call stone weirs?", /shi-wen/], ["When was the story house converted?", /2021/],
    ["What year was it converted?", /2021/], ["How fast does the algal reef grow?", /1 cm/], ["What ingredients go into xianhaifan?", /garlic/], ["Who wrote the source article?", /Chi Wen-Fen/],
    ["Who built the stone weirs?", null], ["Who invented the stone weirs?", null], ["How many stone weirs are there in Xinwu?", null], ["How old are the stone weirs?", null],
    ["Which dynasty were the stone weirs built in?", null], ["How were they built?", null], ["Who manages the stone weirs in Penghu?", null],
  ],
};
// Other wordings and near misses: the subject is here but the thing asked isn't, or the other way round.
const MORE = {
  "zh-Hant": [
    ["請問石滬現在是由哪個單位負責管理的呢？", /協會/], ["誰在守護石滬？", /協會/], ["石滬的客語怎麼說？", /石塭/], ["石滬是做什麼用的？", /捕魚/], ["石塭是什麼", /捕魚/], ["藻礁每十年長多少公分？", /1 公分/],
    ["藻礁長一公分要多久？", /10 年/], ["警察宿舍後來變成什麼？", /故事館/], ["鹹醢飯怎麼做？", /米酒/], ["漲潮的客語怎麼說？", /流水來/], ["這篇報導是誰寫的？", /戚文芬/], ["新屋在哪裡？", /桃園市/],
    ["客家人只住在山區嗎？", /山區/], ["介紹一下藻礁", /1 公分/], ["石滬", /捕魚/], ["石滬有什麼用途？", /捕魚/], ["石滬是用什麼做的？", /石造/], ["石滬如何運作？", /潮汐/], ["藻礁一年長多少？", /1 公分/], ["這些資料是從哪裡來的？", /報導/],
    ["石滬長得多快？", null], ["石滬故事館是誰蓋的？", null], ["石滬故事館是用什麼做的？", null], ["澎湖的石滬是誰在管理？", null], ["藻礁的客語怎麼說？", null], ["藻礁是誰在管理？", null], ["協會是哪一年成立的？", null],
    ["石滬協會有多少人？", null], ["石滬有多高？", null], ["為什麼要蓋石滬？", null], ["石滬是什麼時候出現的？", null], ["石滬最早是誰想出來的？", null], ["石滬的缺點是什麼？", null], ["石滬現在還能用嗎？", null],
    ["石滬是什麼顏色？", null], ["石滬好玩嗎？", null], ["鹹醢飯是誰發明的？", null], ["鹹醢飯要放多少鹽？", null], ["石滬是誰的？", null], ["石滬是怎麼堆出來的？", null], ["今天天氣如何？", null], ["石滬門票多少錢？", null], ["石滬的歷史有多久？", null], ["石滬的由來", null], ["誰在管理故事館？", null], ["石滬裡有什麼魚？", null], ["石滬是荷蘭人蓋的嗎？", null],
  ],
  en: [
    ["Who takes care of the weirs?", /association/], ["What are stone weirs used for?", /catch fish/], ["What was the Stone Weir Story Hall used for before?", /dormitory/], ["What became of the police dormitory?", /Story Hall/], ["What does liushueilai mean?", /rising tide/],
    ["How is xianhaifan made?", /garlic/], ["Tell me about the algal reef", /1 cm/], ["What are stone weirs made of?", /stone structure/], ["When did the police dormitory become the Story Hall?", /2021/], ["Where is Xinwu?", /Taoyuan/], ["What is the Hakka word for stone weir?", /shi-wen/],
    ["How long does it take the reef to grow 1 cm?", /10 years/], ["Where do these records come from?", /reportage/],
    ["Who built the Story Hall?", null], ["Who designed the weirs?", null], ["When were the stone weirs built?", null], ["Why were the stone weirs built?", null], ["How tall is a stone weir?", null], ["What is the weight of a stone weir?", null], ["How fast do stone weirs grow?", null],
    ["What do the Hakka call the algal reef?", null], ["Who owns the stone weirs?", null], ["When was the association founded?", null], ["How many volunteers are there?", null], ["Are the stone weirs open on Sundays?", null], ["How much does a ticket cost?", null], ["What do people in Japan call stone weirs?", null], ["Who made the first stone weir?", null], ["How do you build a stone weir?", null], ["What's the history of stone weirs?", null], ["Are the weirs still used?", null],
  ],
};

let aiStatus;
let used; // turns this person has already used today
let aiCalls;
globalThis.fetch = async (input, init = {}) => {
  const url = new URL(input);
  if (url.host === "ai.test") {
    aiCalls++;
    return new Response("{}", { status: aiStatus });
  }
  assert.equal(url.host, "db.test");
  if (init.method === "POST") return Response.json([{ id: 1 }], { status: 201 });
  if (init.method === "DELETE") return new Response(null, { status: 204 });
  return new Response(null, { headers: { "content-range": `*/${url.searchParams.get("node_scope").includes("person-") ? used : 1}` } });
};
const jar = new Map();
globalThis.__request = { cookies: { get: (k) => (jar.has(k) ? { value: jar.get(k) } : undefined), set: (k, v) => jar.set(k, v) }, headers: new Headers({ "x-forwarded-for": "203.0.113.50" }) };
const askDemo = async (question, lang) => (await ask(new Request("http://site.test/api/ask", { method: "POST", body: JSON.stringify({ question, nodeSlugs: ["xinwu"], lang }) }))).json();

const saved = { ...process.env };
beforeEach(() => {
  aiStatus = 500;
  used = 1;
  aiCalls = 0;
  resetLocalUsage();
  Object.assign(process.env, { ANTHROPIC_BASE_URL: "http://ai.test", ANTHROPIC_API_KEY: "fake-platform-key", APP_ENCRYPTION_KEY: "x".repeat(40), NEXT_PUBLIC_SUPABASE_URL: "http://db.test", SUPABASE_SERVICE_ROLE_KEY: "fake-service-key" });
});
afterEach(() => {
  for (const k of ["ANTHROPIC_BASE_URL", "ANTHROPIC_API_KEY", "APP_ENCRYPTION_KEY", "NEXT_PUBLIC_SUPABASE_URL", "SUPABASE_SERVICE_ROLE_KEY"]) if (saved[k] === undefined) delete process.env[k]; else process.env[k] = saved[k];
});

async function check(tables, aiError) {
  const wrong = [];
  for (const [lang, rows] of Object.entries(tables))
    for (const [question, has] of rows) {
      const r = await askDemo(question, lang);
      const admits = /沒有足夠的資訊|not enough/.test(r.answer);
      const ok = has ? r.grounded && r.citations.length > 0 && has.test(r.answer) : admits && !r.grounded && r.citations.length === 0;
      if (!ok) wrong.push(`${question} → ${r.answer.slice(0, 60)}`);
      assert.equal(r.mode, "demo");
      if (aiError === null) assert.equal(r.aiError, undefined);
    }
  assert.deepEqual(wrong, []);
}

test("沒接 AI：有根據的照答並附出處，沒有根據的直接說資訊不足", async () => {
  delete process.env.ANTHROPIC_API_KEY;
  await check(TABLE, null);
  assert.equal(aiCalls, 0);
});

test("AI 壞掉：同一張表，結果一樣", async () => {
  await check(TABLE);
  assert.ok(aiCalls > 0);
  assert.match((await askDemo("石滬是誰蓋的？", "zh-Hant")).aiError, /暫時無法使用/);
});

test("次數用完：同一張表，結果一樣", async () => {
  used = PLATFORM_LIMITS.person + 1;
  await check(TABLE);
  assert.equal(aiCalls, 0);
  assert.match((await askDemo("誰在守護石滬？", "zh-Hant")).aiError, /今天.*次數/);
});

test("換個問法、主題對但問的事不在紀錄裡", async () => {
  delete process.env.ANTHROPIC_API_KEY;
  await check(MORE, null);
});

test("從紀錄頁帶名稱過來問，答的就是那一筆", async () => {
  delete process.env.ANTHROPIC_API_KEY;
  for (const e of xinwuEntities.filter((x) => x.governance.geoTier !== "restricted"))
    for (const lang of ["zh-Hant", "en"]) assert.deepEqual((await askDemo(e.label[lang], lang)).citations.map((c) => c.id), [e.id], e.label[lang]);
});

test("一般人的問法：紀錄有的答得出來，紀錄沒有的說不知道", async () => {
  delete process.env.ANTHROPIC_API_KEY;
  const wrong = [];
  for (const [question, has, id] of Object.values(HAS).flat()) {
    const r = await askDemo(question);
    if (!r.grounded || !has.test(r.answer) || !r.citations.some((c) => c.id === id)) wrong.push(`有資料：${question} → ${r.answer.slice(0, 60)}`);
  }
  for (const question of [...NOT, ...GUESS_NOT]) {
    const r = await askDemo(question);
    if (r.grounded || r.citations.length || !/沒有足夠的資訊|not enough/.test(r.answer)) wrong.push(`沒資料：${question} → ${r.answer.slice(0, 60)}`);
  }
  assert.deepEqual(wrong, []);
});

test("猜錯的是非題：直接說紀錄寫的是什麼", async () => {
  delete process.env.ANTHROPIC_API_KEY;
  const wrong = [];
  for (const [question, has, id] of GUESS) {
    const r = await askDemo(question);
    if (!r.grounded || !has.test(r.answer) || !/^(紀錄寫的是：|What the records say: )/.test(r.answer) || !r.citations.some((c) => c.id === id) || r.baseline) wrong.push(`${question} → ${r.answer.slice(0, 60)}`);
  }
  assert.deepEqual(wrong, []);
});

test("說不知道時，請人做的事在這一頁做得到", async () => {
  delete process.env.ANTHROPIC_API_KEY;
  for (const [question, says] of [["石滬是誰蓋的？", /換個問法/], ["Who built the stone weirs?", /Try asking another way/]]) {
    const { answer } = await askDemo(question);
    assert.match(answer, says);
    assert.doesNotMatch(answer, /討論區|在地節點|community|node/);
  }
});

test("每一筆公開的紀錄，表裡都有人問到", () => {
  const asked = new Set(Object.values(HAS).flat().map((row) => row[2]));
  assert.deepEqual(xinwuEntities.filter((e) => e.governance.geoTier !== "restricted" && !asked.has(e.id)).map((e) => e.id), []);
});

test("論文的對照回答，只在問的就是那一題時出現", async () => {
  delete process.env.ANTHROPIC_API_KEY;
  for (const b of baselineAnswers)
    for (const lang of ["zh-Hant", "en"]) assert.deepEqual((await askDemo(b.question[lang], lang)).baseline, { answer: b.answer[lang], error: b.error[lang] }, b.question[lang]);
  for (const [question, has] of [["故事館以前是什麼地方？", /社區中心/], ["石滬的客家話是什麼？", /獨特的說法/], ["藻礁一年可以長多少？", /公釐/], ["What are the ingredients of xianhaifan?", /soy sauce/]]) assert.match((await askDemo(question)).baseline.answer, has);
  for (const question of [...NOT, ...GUESS_NOT, "故事館以前是誰住的？", "Who lived in the Story Hall before?", "故事館門票多少錢？", "故事館幾點開？", "Is the Story Hall free?", "客家話的謝謝怎麼說？", "藻礁是什麼？", "藻礁在哪裡？", "故事館在哪裡？", "故事館是哪一年改建的？", "鹹醢飯怎麼做？", "鹹醢飯有放蒜嗎？", "故事館以前是警察宿舍嗎？", "流水來是什麼意思？", "石塭是什麼意思？", "漲潮的客家話怎麼說？", "石滬是誰在管理？"])
    assert.equal((await askDemo(question)).baseline, undefined, question);
});

test("給一般人看的說明不夾學術用語，學術說明另外附上", async () => {
  delete process.env.ANTHROPIC_API_KEY;
  for (const e of xinwuEntities) assert.doesNotMatch(Object.values(e.description).join(""), /CIDOC|PROV-O|FPIC|地理隱私|geo-privacy|\b[EP]\d+\b/, e.id);
  const r = await askDemo("石滬現在是誰在顧？");
  assert.match(r.answer, /^現在守護石滬的是正式石滬協會/);
  assert.match(r.citations.find((c) => c.id === "X-EV-GOV").note, /CIDOC-CRM/);
});
