import assert from "node:assert/strict";
import { test } from "node:test";

const { demoExtract, demoScript, emptyState, nextQuestion, openingQuestion } = await import("../src/lib/interview.ts");

function walk(lang, lines) {
  let state = emptyState();
  const turns = [{ role: "ai", content: openingQuestion[lang] }];
  for (const content of lines) {
    turns.push({ role: "user", content });
    state = demoExtract(state, content, turns.length - 1, lang);
    turns.push({ role: "ai", content: nextQuestion(state, lang, turns) });
  }
  return { state, questions: turns.filter((t) => t.role === "ai").map((t) => t.content) };
}

test("內建題目：每一題只問一次，沒抓到就換下一題，問完就說問完了", () => {
  for (const [lang, lines] of [
    ["zh", ["我阿公以前在新屋海邊顧石滬，大家叫它石塭。", "在新屋海邊。", "大家叫它石塭。", "漲潮我們說流水來。", "沒有了。", "就這樣。", "嗯。", "嗯。", "嗯。", "嗯。"]],
    ["en", ["My grandfather looked after a stone weir on the Xinwu coast.", "Xinwu coast.", "The rising tide is called liushueilai.", "That's all.", "Nothing more.", "No.", "No.", "No.", "No.", "No."]],
    ["zh", Array(12).fill("嗯。")],
  ]) {
    const { questions } = walk(lang, lines);
    const end = questions.findIndex((q) => /^(謝謝你|Thank you)/.test(q));
    assert.ok(end > 0, "會走到最後");
    assert.equal(new Set(questions.slice(0, end)).size, end, questions.join("\n"));
    assert.match(questions[end], /題目都問完了|That's every question/, "沒抓齊時不說七個面向都有了");
    assert.ok(questions.slice(end).every((q) => q === questions[end]), "之後不會再倒回去問");
  }
});

test("示範訪談照樣走到七個面向都有，同意放在最後問", () => {
  for (const lang of ["zh", "en"]) {
    const { state, questions } = walk(lang, demoScript[lang]);
    assert.ok(Object.values(state.coverage).every(Boolean));
    assert.match(questions.at(-1), /七個面向都有|All seven facets/);
    assert.equal(new Set(questions).size, questions.length);
  }
});
