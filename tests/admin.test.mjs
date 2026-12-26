import assert from "node:assert/strict";
import { afterEach, test } from "node:test";

const { default: AdminPage } = await import("../src/app/[lang]/admin/page.tsx");
const env = process.env.NODE_ENV;
afterEach(() => { process.env.NODE_ENV = env ?? "test"; });

test("正式站沒有開放後台頁", async () => {
  process.env.NODE_ENV = "production";
  await assert.rejects(async () => AdminPage(), /NOT_FOUND/);
});

test("本機開發仍看得到後台示範頁", async () => {
  process.env.NODE_ENV = "development";
  assert.ok(await AdminPage());
});
