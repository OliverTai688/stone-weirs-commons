import assert from "node:assert/strict";
import { beforeEach, test } from "node:test";

let mails; // sent through the mail provider stand-in
let rows; // stand-in for the qa_logs table
let storeDown;
let mailDown;
const reply = (body, init) => new Response(body === null ? null : JSON.stringify(body), init);

globalThis.fetch = async (input, init = {}) => {
  const url = new URL(input);
  if (url.host === "api.resend.com") {
    if (mailDown) return reply({}, { status: 500 });
    mails.push(JSON.parse(init.body).to[0]);
    return reply({ id: "fake" });
  }
  assert.equal(url.host, "db.test");
  if (storeDown) return reply({}, { status: 500 });
  if (init.method === "POST") {
    rows.push({ ...JSON.parse(init.body), id: (rows.at(-1)?.id ?? 0) + 1 });
    return reply([{ id: rows.at(-1).id }], { status: 201 });
  }
  if (init.method === "DELETE") {
    rows = rows.filter((r) => `eq.${r.id}` !== url.searchParams.get("id"));
    return reply(null, { status: 204 });
  }
  const tag = url.searchParams.get("node_scope").match(/^cs\.\{(.+)\}$/)[1];
  const upTo = Number(url.searchParams.get("id")?.replace("lte.", "") ?? Infinity);
  return reply(null, { headers: { "content-range": `*/${rows.filter((r) => r.node_scope.includes(tag) && r.id <= upTo).length}` } });
};

let copy = 0;
/** Loads the routes with fresh memory, like another server instance. */
async function instance() {
  const n = ++copy;
  const { POST: join } = await import(`../src/app/api/join/route.ts?i=${n}`);
  const { POST: hook } = await import(`../src/app/api/webhooks/formhug/route.ts?i=${n}`);
  return {
    join: async (email) =>
      (await join(new Request("http://site.test/api/join", { method: "POST", headers: { origin: "http://site.test", host: "site.test" }, body: JSON.stringify({ fullName: "測試甲", email, privacy: true, lang: "zh" }) }))).json(),
    hook: (email, query = "") =>
      hook(new Request(`http://site.test/api/webhooks/formhug${query}`, { method: "POST", body: JSON.stringify({ event_type: "entry_created", data: { form: "fake-form", entry: { serial_number: ++copy, field_1: "測試乙", field_2: email } } }) })),
  };
}

beforeEach(() => {
  mails = [];
  rows = [];
  storeDown = mailDown = false;
  Object.assign(process.env, {
    RESEND_API_KEY: "fake-mail-key", EMAIL_FROM: "site@example.test", FORMHUG_FORM_TOKEN: "fake-form", FORMHUG_WEBHOOK_SECRET: "fake-shared-key",
    NEXT_PUBLIC_SUPABASE_URL: "http://db.test", SUPABASE_SERVICE_ROLE_KEY: "fake-service-key",
  });
});

test("表單通知沒有設定密碼時不寄信", async () => {
  delete process.env.FORMHUG_WEBHOOK_SECRET;
  const site = await instance();
  assert.equal((await site.hook("a@example.test")).status, 503);
  assert.equal(mails.length, 0);
  assert.equal((await site.join("a@example.test")).emailed, true, "網站的報名不受影響");
});

test("表單通知密碼正確才寄信", async () => {
  const site = await instance();
  assert.equal((await site.hook("b@example.test")).status, 403);
  assert.equal((await site.hook("b@example.test", "?key=wrong")).status, 403);
  assert.equal(mails.length, 0);
  assert.deepEqual(await (await site.hook("b@example.test", "?key=fake-shared-key")).json(), { sent: true });
  assert.deepEqual(mails, ["b@example.test"]);
});

test("同一個信箱一天一封，換機器也接著算", async () => {
  assert.equal((await (await instance()).join("c@example.test")).emailed, true);
  const again = await (await instance()).join("C@example.test");
  assert.equal(again.registered, true);
  assert.equal(again.emailed, false);
  assert.equal(mails.length, 1);
  assert.doesNotMatch(JSON.stringify(rows), /example\.test|測試/);
});

test("每小時總數換機器也接著算", async () => {
  for (let i = 0; i < 65; i++) await (await instance()).join(`d${i}@example.test`);
  assert.equal(mails.length, 60);
});

test("寄信失敗不佔次數，可以再試", async () => {
  const site = await instance();
  mailDown = true;
  assert.equal((await site.join("e@example.test")).emailed, false);
  assert.equal(rows.length, 0);
  mailDown = false;
  assert.equal((await site.join("e@example.test")).emailed, true);
});

test("共用次數連不上時，報名照常收到信", async () => {
  storeDown = true;
  assert.equal((await (await instance()).join("f@example.test")).emailed, true);
});

test("沒有接資料庫時，單一機器仍有同一信箱的限制", async () => {
  delete process.env.SUPABASE_SERVICE_ROLE_KEY;
  const site = await instance();
  assert.equal((await site.join("g@example.test")).emailed, true);
  assert.equal((await site.join("g@example.test")).emailed, false);
});

test("歡迎信隨時寄都適用：不寫日期和單次活動", async () => {
  const { buildWelcome, FORM_CHOICES } = await import("../src/server/email/welcome.ts");
  for (const lang of ["zh", "en"]) for (const pilot of [FORM_CHOICES.pilotYes, FORM_CHOICES.pilotMaybe, undefined]) {
    const { text } = buildWelcome({ to: "a@example.test", name: "測試", lang, source: "site", pilot });
    assert.doesNotMatch(text, /20\d\d|October|10 月|conference|會議|APCONF/);
    assert.match(text, /開放登入之後|Once sign-in opens/);
  }
});

test("寄不出歡迎信時，回覆帶著原因", async () => {
  mailDown = true;
  const r = await (await instance()).join("w@example.test");
  assert.deepEqual(r, { registered: true, emailed: false, reason: "failed" });
  const { dictionaries } = await import("../src/i18n/dictionaries.ts");
  for (const d of Object.values(dictionaries)) for (const k of ["sent", "recipient_limit", "hourly_cap", "not_configured", "failed", "unknown"]) assert.ok(d.welcome.mail[k]);
});
