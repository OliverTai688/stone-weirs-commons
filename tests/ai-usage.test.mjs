import assert from "node:assert/strict";
import { afterEach, beforeEach, test } from "node:test";

const { POST: ask } = await import("../src/app/api/ask/route.ts");
const { POST: interview } = await import("../src/app/api/interview/route.ts");
const { emptyState } = await import("../src/lib/interview.ts");
const { getUserKey, setUserKey } = await import("../src/server/ai/keystore.ts");
const usage = await import("../src/server/ai/usage.ts").catch(() => null);
const { demoQuestions } = await import("../src/data/xinwu.ts");
const NODE_ENV = process.env.NODE_ENV;
const LIMITS = usage?.PLATFORM_LIMITS ?? { person: 40, network: 120, total: 200 };

let aiCalls; // bodies sent to the AI provider
let rows; // stand-in for the qa_logs table
let storeDown;
let aiStatus;

const reply = (body, init) => new Response(body === null ? null : JSON.stringify(body), init);

globalThis.fetch = async (input, init = {}) => {
  const url = new URL(input);
  if (url.host === "ai.test") {
    aiCalls.push(JSON.parse(init.body));
    if (aiStatus) return reply({}, { status: aiStatus });
    const id = aiCalls.at(-1).messages[0].content.match(/^Records:\n\[([A-Z0-9-]+)\]/)?.[1];
    return reply({ content: [{ type: "text", text: `石滬是石頭砌成的捕魚設施。[${id}]` }] });
  }
  if (url.host === "db.test") {
    if (storeDown) return reply({ message: "down" }, { status: 500 });
    assert.equal(url.pathname, "/rest/v1/qa_logs");
    if (init.method === "POST") {
      const row = { ...JSON.parse(init.body), id: (rows.at(-1)?.id ?? 0) + 1 };
      rows.push(row);
      return reply([{ id: row.id }], { status: 201 });
    }
    if (init.method === "DELETE") {
      rows = rows.filter((r) => `eq.${r.id}` !== url.searchParams.get("id"));
      return reply(null, { status: 204 });
    }
    const tag = url.searchParams.get("node_scope").match(/^cs\.\{(.+)\}$/)[1];
    const upTo = Number(url.searchParams.get("id")?.replace("lte.", "") ?? Infinity);
    assert.match(url.searchParams.get("created_at"), /^gte\.\d{4}-\d\d-\d\dT00:00:00/);
    const n = rows.filter((r) => r.node_scope.includes(tag) && r.id <= upTo).length;
    return reply(null, { headers: { "content-range": `*/${n}` } });
  }
  throw new Error(`unexpected request to ${url.host}`);
};

/** A visitor: own cookie jar and network address. `keep: false` = a browser that stores no cookies. */
function visitor(ip, { keep = true } = {}) {
  let jar = new Map();
  return async (fn) => {
    if (!keep) jar = new Map();
    globalThis.__request = {
      cookies: { get: (k) => (jar.has(k) ? { value: jar.get(k) } : undefined), set: (k, v) => jar.set(k, v) },
      headers: new Headers({ "x-forwarded-for": ip }),
    };
    return fn();
  };
}
const post = (body, page) => new Request("http://site.test/api", { method: "POST", body: JSON.stringify(body), headers: { host: "site.test", ...(page && { referer: page }) } });
const askOnce = (v, more = {}, page) => v(async () => (await ask(post({ question: "石滬是什麼？", nodeSlugs: ["xinwu"], lang: "zh-Hant", ...more }, page))).json());

beforeEach(() => {
  aiCalls = [];
  rows = [];
  storeDown = false;
  aiStatus = 0;
  usage?.resetLocalUsage();
  Object.assign(process.env, {
    ANTHROPIC_BASE_URL: "http://ai.test", ANTHROPIC_API_KEY: "fake-platform-key", APP_ENCRYPTION_KEY: "x".repeat(40),
    NEXT_PUBLIC_SUPABASE_URL: "http://db.test", SUPABASE_SERVICE_ROLE_KEY: "fake-service-key",
  });
});

afterEach(() => {
  if (NODE_ENV === undefined) delete process.env.NODE_ENV;
  else process.env.NODE_ENV = NODE_ENV;
});

test("同一個人用到每日次數後，改用示範引擎並說明原因", async () => {
  const v = visitor("203.0.113.1");
  for (let i = 0; i < LIMITS.person; i++) await askOnce(v);
  assert.equal(aiCalls.length, LIMITS.person);
  const r = await askOnce(v);
  assert.equal(aiCalls.length, LIMITS.person);
  assert.equal(r.mode, "demo");
  assert.ok(r.answer.length > 10);
  assert.match(r.aiError, /今天.*次數用完了，已經直接查資料回答/);
  assert.doesNotMatch(r.aiError, /金鑰|設定/);
  assert.match((await askOnce(v, { lang: "en" })).aiError, /today's AI turns, so this comes straight from the records/);
  assert.equal((await askOnce(visitor("203.0.113.2"))).mode, "llm");
  assert.equal(aiCalls.length, LIMITS.person + 1, "別人不受影響");
});

test("次數用完後，紀錄裡沒有答案的題目會說資訊不足", async () => {
  const v = visitor("203.0.113.14");
  for (let i = 0; i < LIMITS.person; i++) await askOnce(v);
  for (const [question, lang] of [["石滬有幾座？", "zh-Hant"], ["石滬有多少個？", "zh-Hant"], ["石滬多長？", "zh-Hant"], ["石滬是哪一年蓋的？", "zh-Hant"], ["是哪一年？", "zh-Hant"], ["How many stone weirs are there?", "en"], ["What year was the stone weir built?", "en"]]) {
    const r = await askOnce(v, { question, lang });
    assert.match(r.answer, /沒有足夠的資訊|not enough/, question);
    assert.equal(r.grounded, false);
    assert.deepEqual(r.citations, []);
  }
  assert.match((await askOnce(v, { question: "石滬有幾座？" })).aiError, /今天.*次數/);
  for (const [question, has] of [["故事館是哪一年改建的？", /2021/], ["藻礁每十年長多少公分？", /1 公分/], ["石滬是什麼？", /捕魚/]]) assert.match((await askOnce(v, { question })).answer, has);
  assert.equal(aiCalls.length, LIMITS.person);
});

test("不保留 cookie 時，同一個網路仍有每日次數", async () => {
  const v = visitor("203.0.113.3", { keep: false });
  for (let i = 0; i < LIMITS.network + 5; i++) await askOnce(v);
  assert.equal(aiCalls.length, LIMITS.network);
});

test("全站有每日總次數，換機器也接著算", async () => {
  for (let i = 0; i < LIMITS.total + 5; i++) {
    usage?.resetLocalUsage(); // a different server instance
    await askOnce(visitor(`198.51.100.${i}`));
  }
  assert.equal(aiCalls.length, LIMITS.total);
});

test("正式站沒有共用次數時，由示範引擎回答", async () => {
  delete process.env.SUPABASE_SERVICE_ROLE_KEY;
  process.env.NODE_ENV = "production";
  const r = await askOnce(visitor("203.0.113.10"));
  assert.equal(aiCalls.length, 0);
  assert.equal(r.mode, "demo");
  assert.equal(r.aiError, undefined);
  assert.ok(r.answer.length > 10);
});

test("正式站接好資料庫時，照常使用平台 AI", async () => {
  process.env.NODE_ENV = "production";
  assert.equal((await askOnce(visitor("203.0.113.11"))).mode, "llm");
});

test("展場螢幕多人共用，只算網路與全站次數", async () => {
  const v = visitor("203.0.113.12");
  const page = "http://site.test/zh/exhibit/xinwu";
  for (let i = 0; i < LIMITS.person + 5; i++) assert.equal((await askOnce(v, {}, page)).mode, "llm");
  for (let i = aiCalls.length; i < LIMITS.network; i++) await askOnce(v, {}, page);
  const r = await askOnce(v, {}, page);
  assert.equal(aiCalls.length, LIMITS.network);
  assert.equal(r.mode, "demo");
  assert.match(r.aiError, /今天的 AI 次數用完了/);
  assert.doesNotMatch(r.aiError, /你|金鑰/);
});

test("不是從展場頁送來的，照樣算每人次數", async () => {
  const v = visitor("203.0.113.15");
  for (let i = 0; i < LIMITS.person; i++) await askOnce(v);
  for (const page of [undefined, "http://site.test/zh/ask", "http://site.test/zh/ask?from=/exhibit/xinwu", "http://site.test/exhibit/nowhere", "http://other.test/zh/exhibit/xinwu", "not a url"]) assert.equal((await askOnce(v, { exhibit: true }, page)).mode, "demo", page);
  assert.equal(aiCalls.length, LIMITS.person);
});

test("建議題不用 AI，也不計次", async () => {
  for (const question of Object.values(demoQuestions).flat()) assert.equal((await askOnce(visitor("203.0.113.13"), { question })).mode, "demo");
  assert.equal(aiCalls.length, 0);
  assert.equal(rows.length, 0);
});

test("本機開發沒有接資料庫時，仍有次數上限", async () => {
  delete process.env.SUPABASE_SERVICE_ROLE_KEY;
  const v = visitor("203.0.113.4");
  for (let i = 0; i < LIMITS.person + 5; i++) await askOnce(v);
  assert.equal(aiCalls.length, LIMITS.person);
});

test("資料庫連不上時先用示範引擎，問答照常", async () => {
  storeDown = true;
  const r = await askOnce(visitor("203.0.113.5"));
  assert.equal(aiCalls.length, 0);
  assert.equal(r.mode, "demo");
  assert.ok(r.answer.length > 10);
});

test("故事訪談共用同一份次數，用完仍可繼續", async () => {
  const v = visitor("203.0.113.6");
  for (let i = 0; i < LIMITS.person; i++) await askOnce(v);
  const body = { turns: [{ role: "ai", content: "請說" }, { role: "user", content: "阿公在新屋區海岸顧石滬。" }], state: emptyState(), lang: "zh" };
  const r = await v(async () => (await interview(post(body))).json());
  assert.equal(aiCalls.length, LIMITS.person);
  assert.equal(r.mode, "demo");
  assert.ok(r.state.entities.length > 0);
  assert.match(r.aiError, /今天.*次數用完了，訪談可以照常繼續/);
});

test("平台 AI 每次讀的長度有上限，保留最新的內容", async () => {
  const v = visitor("203.0.113.7");
  const turns = [...Array.from({ length: 20 }, () => ({ role: "ai", content: "長".repeat(4000) })), { role: "user", content: "最新的一句話" }];
  await v(() => interview(post({ turns, state: emptyState(), lang: "zh" })));
  const sent = aiCalls[0].messages[0].content;
  assert.ok(sent.length <= 12_000, `sent ${sent.length}`);
  assert.ok(sent.endsWith("最新的一句話"));
});

test("使用自己金鑰的人不受平台次數限制", async () => {
  const v = visitor("203.0.113.8");
  await askOnce(v); // creates the session cookie
  await v(async () => {
    const session = { userId: globalThis.__request.cookies.get("swc_uid").value };
    await setUserKey(session, "anthropic", "fake-own-key", "fake-model");
    assert.ok(await getUserKey(session));
  });
  aiCalls = [];
  for (let i = 0; i < LIMITS.person + 5; i++) await askOnce(v);
  assert.equal(aiCalls.length, LIMITS.person + 5);
});

test("紀錄裡不留問題內容和網路位址", async () => {
  await askOnce(visitor("203.0.113.9"));
  assert.equal(rows.length, 1);
  assert.doesNotMatch(JSON.stringify(rows), /203\.0\.113|石滬是什麼/);
});

test("平台 AI 出狀況時只說暫時無法使用，用自己金鑰的人才看到金鑰提示", async () => {
  const body = { turns: [{ role: "ai", content: "請說" }, { role: "user", content: "阿公在新屋區海岸顧石滬。" }], state: emptyState(), lang: "zh" };
  const v = visitor("203.0.113.15");
  for (aiStatus of [401, 403, 404, 429, 500]) {
    for (const r of [await askOnce(v), await v(async () => (await interview(post(body))).json())]) {
      assert.match(r.aiError, /AI 服務暫時無法使用/);
      assert.doesNotMatch(r.aiError, /你|金鑰|模型/);
    }
  }
  assert.match((await askOnce(v, { lang: "en" })).aiError, /temporarily unavailable/);
  await v(() => setUserKey({ userId: globalThis.__request.cookies.get("swc_uid").value }, "anthropic", "fake-own-key", "fake-model"));
  aiStatus = 401;
  assert.match((await askOnce(v)).aiError, /你的 AI 金鑰無效/);
  aiStatus = 429;
  assert.match((await askOnce(v)).aiError, /你的 AI 金鑰達到/);
});
