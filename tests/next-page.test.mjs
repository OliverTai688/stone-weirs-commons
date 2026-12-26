import assert from "node:assert/strict";
import { test } from "node:test";

const { nextPage } = await import("../src/lib/next-page.ts");

test("報名後只回到本站的頁面", () => {
  for (const page of ["/ask", "/zh/ask?node=xinwu", "/tools/interview", "/en/nodes/xinwu#map", "/zh/nodes/xinwu/graph", "/nodes/penghu", "/exhibit/xinwu", "/settings/ai", "/", "/zh", "/welcome"]) assert.equal(nextPage(page), page);
  for (const other of [undefined, "", ["/ask"], "ask", "https://other.test/a", "javascript:alert(1)", "//other.test", "/\\other.test", "\\\\other.test", "/\t/other.test", "/\n/other.test", "/.//other.test", "/zh/..//other.test", "/%2e//other.test", " //other.test", "/api/join", "/join", "/nope", "/@someone", "/zh/nope", "/ask/more", "/nodes/nowhere", "/nodes/penghu/graph", "/exhibit/penghu", "/admin"])
    assert.equal(nextPage(other), "/welcome", JSON.stringify(other));
});

test("網址砍短的人到那一區的第一頁，不存在的仍是 404", async () => {
  const { NextRequest } = await import("next/server.js");
  const { proxy } = await import("../src/proxy.ts");
  const go = (path) => proxy(new NextRequest(`http://site.test${path}`))?.headers;
  for (const [from, to] of [["/zh/nodes", "/zh/nodes/xinwu"], ["/en/nodes", "/en/nodes/xinwu"], ["/zh/exhibit", "/zh/exhibit/xinwu"], ["/zh/tools", "/zh/tools/interview"], ["/en/settings", "/en/settings/ai"]])
    assert.equal(go(from).get("location"), `http://site.test${to}`);
  assert.equal(go("/zh/nodes/nowhere").get("x-middleware-rewrite"), "http://site.test/zh/not-found");
  assert.equal(go("/zh/exhibit/penghu").get("x-middleware-rewrite"), "http://site.test/zh/not-found");
  for (const path of ["/zh", "/zh/ask", "/zh/nodes/xinwu", "/zh/nodes/penghu", "/zh/nope"]) assert.equal(go(path), undefined, path);
});
