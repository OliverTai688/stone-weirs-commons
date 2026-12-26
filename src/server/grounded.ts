import type { Entity } from "@/lib/types";
import { clean } from "./answerable";

/**
 * Does a reply say only what the records it cites say?
 *
 * A valid source code proves nothing by itself: "it used to be a temple [PL-03]" cites a real record. So every number
 * (with its unit), every name and every other word that carries meaning has to be found in the cited records. What is
 * allowed beyond them is listed here: words that only hold a sentence together, and other ways to say what a record says.
 * Anything unrecognised counts as not supported; the record itself is then shown instead, so being strict costs little.
 *
 * What this can't see: true words put together wrongly ("the association handed over to the volunteers").
 */

/** Sentence glue. Verbs that claim something (蓋, 發明, 成立, built, founded, owned) must come from the record. */
const GLUE_ZH = new Set(
  "的 是 在 有 了 也 都 就 還 又 才 則 而 並 且 和 與 及 跟 或 以 於 為 之 其 此 這 那 該 它 他 她 你 您 我 們 由 把 將 讓 被 從 到 向 對 給 用 會 能 可 所 著 過 地 得 等 中 裡 內 上 時 後 前 即 來 成 指 叫 稱 說 做 種 個 篇 段 則 道 座 間 位 名 項 詞 字 一 它們 他們 這裡 這個 這種 這些 這是 這篇 這段 這項 這座 那裡 那個 一種 一個 一篇 一段 一則 一道 一座 一間 一位 一項 一些 一詞 其中 以及 而且 並且 因此 所以 因為 由於 透過 藉由 關於 至於 對於 根據 依據 依照 紀錄 記錄 資料 記載 描述 提到 指出 說明 寫道 顯示 表示 內容 介紹 目前 現在 如今 現今 過去 以前 之前 從前 早期 原本 原先 本來 原來 後來 之後 隨後 當時 當地 在地 主要 大約 大概 約 約為 左右 相當 相當於 也就是 就是 就是指 即是 稱為 稱作 稱之為 叫做 叫作 又稱 也稱 名為 意思 意思是 意指 指的是 是指 代表 用來 用於 利用 使用 作為 當作 可以 能夠 曾 曾經 曾是 已 已經 同時 既是 而是 位於 位在 坐落 屬於 是在 地方 說法 名稱 名字 稱呼 方式 方法 平均 每 請 參考 靠 最早 最初 簡單來說 早".split(" "),
);
const GLUE_EN = new Set(
  "a an the this that these those it its they them their he she his her we you i is are was were be been being has have had do does did will would can could may of in on at to for from by with as into onto about around over under than then and or but so if when where which who whom whose what how also too both either each every all any some such only just more most very there here not no now today currently once formerly previously originally before after later since while during because therefore thus according based record records recorded say says said state states stated note notes noted describe describes described mention mentions mentioned show shows shown mean means meaning meant refer refers referred referring call calls called known name names named term terms word words used use uses using way kind type sort form place approximately roughly about nearly average rate itself themselves own other another one ones become became becomes turned located situated part people comes come came information single simply take takes".split(" "),
);

/** Another way to say what a record says: allowed when the record has the first. */
const ALSO: [RegExp, string][] = [
  [/石造/, "石頭 石塊 石材 石砌 砌 砌成 堆砌 堆砌而成 砌成的 做成 stones rock rocks"],
  [/構造/, "堆成 結構 設施 裝置 陷阱 建築 trap traps structures"],
  [/潮汐/, "潮水 漲落 漲退 潮起潮落 海水 tidal tides sea"],
  [/捕魚/, "魚 魚群 魚類 捕捉 捕獲 捕撈 困住 fishing traps trapping catches catching"],
  [/守護/, "管理 維護 照顧 照料 看顧 負責 保護 manage manages managed managing maintain maintains maintained care cared caring charge responsible protect protects protected"],
  [/巡守/, "巡邏 巡視 patrolling patrols"],
  [/維繫/, "傳承 保存 延續 維持 preserve preserves preserved maintain maintained"],
  [/宿舍/, "建築 建築物 房子 building"],
  [/改建/, "改造 改成 改為 變成 成為 轉變 整修 轉型 renovated turned transformed"],
  [/轉型|改由|轉變/, "變成 成為 改成 改為 轉變 演變 接手 交給 evolved developed changed"],
  [/報導/, "文章 作者 撰寫 寫 article articles report story"],
  [/作者/, "撰寫 寫 作家 wrote written writer writes"],
  [/製作/, "做成 製成 調製 醃製 醃漬 調味 加入 加 材料 食材 原料 成分 配料 包含 包括 含 有 ingredient ingredients seasoned seasoning flavoured flavored contain contains includes include preserving fermented"],
  [/料理/, "菜 菜餚 食物 食品 飯 foods meal"],
  [/華語/, "國語 中文 chinese"],
  [/客家/, "客語 客家話 客家人 language"],
  [/漲潮/, "潮水 上漲 漲 海水 high incoming tides rises rise coming"],
  [/詞彙|這個詞|稱/, "用語 詞語 詞 vocabulary expression"],
  [/生長/, "成長 增長 長 長高 緩慢 很慢 慢 非常 非常緩慢 速度 slow slowly growing growth grow"],
  [/社群/, "社區 族群 communities fishers fishermen"],
  [/不只|刻板印象/, "不僅 不單 不 不是 並 並非 只 只有 只是 不只是 不僅僅 山上 海邊 沿海 靠海 居住 生活 住 mountains mountainous coast sea shore live lives living merely"],
  [/行政區/, "區 市 不公開 city part"],
  [/植物/, "metaphorical compares compared comparing"],
];

const CN: Record<string, number> = { 〇: 0, 零: 0, 一: 1, 二: 2, 兩: 2, 三: 3, 四: 4, 五: 5, 六: 6, 七: 7, 八: 8, 九: 9 };
function chinese(s: string) {
  if (!/[十百千萬]/.test(s)) return Number([...s].map((c) => CN[c]).join(""));
  let total = 0, digit = 0;
  for (const c of s) {
    const by = { 十: 10, 百: 100, 千: 1000 }[c];
    if (c === "萬") { total = (total + digit) * 10000; digit = 0; }
    else if (by) { total += (digit || 1) * by; digit = 0; }
    else digit = CN[c];
  }
  return total + digit;
}
const WORDS: Record<string, number> = { two: 2, three: 3, four: 4, five: 5, six: 6, seven: 7, eight: 8, nine: 9, ten: 10, eleven: 11, twelve: 12, fifteen: 15, twenty: 20, thirty: 30, forty: 40, fifty: 50, sixty: 60, seventy: 70, eighty: 80, ninety: 90, hundred: 100, thousand: 1000 };

const UNITS: [string, string][] = [["year", "年|years?|yrs?"], ["cm", "公分|釐米|厘米|centimet(?:re|er)s?|cm"], ["mm", "公釐|毫米|millimet(?:re|er)s?|mm"], ["m", "公尺|米(?!酒)|met(?:re|er)s?"], ["km", "公里|kilomet(?:re|er)s?|km"], ["char", "字|characters?|words?"]];
const UNIT = UNITS.map(([, re]) => re).join("|");
const unitOf = (s: string) => UNITS.find(([, re]) => new RegExp(`^(?:${re})$`).test(s))?.[0] ?? s;

/** Numbers with what they count, and the text without them. "Every year" is one year; "a decade" is ten. */
function numbers(text: string) {
  const found: { n: number; unit: string }[] = [];
  const t = text
    .replace(/[每一]一?年(?!代)|\b(?:an?|per|each|every|one) year\b|\b(?:annually|annual|yearly)\b/g, " 1年 ")
    .replace(/每(?=公分|公釐|公尺)/g, " 1")
    .replace(new RegExp(`\\b(?:an?|per|each|every|one)(?: single)? (?=(?:${UNIT})\\b)`, "g"), " 1 ")
    .replace(/一(?=\s*(?:公分|公釐|公尺|公里|cm|mm))/g, "1")
    .replace(new RegExp(`\\b(?:${Object.keys(WORDS).join("|")})\\b`, "g"), (w) => String(WORDS[w]))
    .replace(/(\d+) (?:decades|10 years)\b/g, (_, n) => `${n * 10} years`).replace(/\bdecades?\b|(?<![\d〇一二三四五六七八九十])年代/g, " 10 years ")
    .replace(/\bcentur(?:y|ies)\b|世紀/g, " 100 years ");
  const rest = t.replace(new RegExp(`(?<![a-z\\d-])(\\d[\\d,]*(?:\\.\\d+)?|[〇零一二兩三四五六七八九十百千萬]{2,}|[二兩三四五六七八九十百千萬](?!者))\\s*([幾多餘]?)\\s*(${UNIT}|[座口個人次處條間種棟公位倍成月日天度%]|)`, "g"), (all, digits: string, some: string, unit: string) => {
    const n = /\d/.test(digits) ? Number(digits.replace(/,/g, "")) : chinese(digits);
    found.push({ n, unit: unitOf(unit) });
    return " ";
  });
  return { found, rest };
}

/** "The year before last" is made of characters that are all on record, and is a date that isn't. */
const RELATIVE_DATE = /[前去今明後]年/;
const CLAIMS_YES = /(?:^|[。.!！\n])\s*(?:是的|對的?(?=[，,。])|沒錯|正確|yes\b|correct\b|right\b|indeed\b|that's right)/;
const NEGATES = /不|沒|未|無|並非|\b(?:not|no|never|nor|neither|none|without)\b/;
const REFUTES = /刻板印象|打破|\bstereotypes?\b|\bchalleng/;

const stem = (w: string) => w.replace(/'s$/, "").replace(/(?<=[a-z]{3})(?:ies|ied)$/, "y").replace(/(?<=[a-z]{3})(?:ing|ed|es|s|e)$/, "").replace(/([b-df-hj-np-tv-z])\1$/, "$1");

export function supportedBy(reply: string, cited: Entity[], alongside: string[] = []): boolean {
  const said = clean(reply.replace(/\[[A-Z0-9-]+\]/g, " ").normalize("NFKC"));
  const source = clean([...cited.flatMap((e) => [e.label, e.description, e.note ?? {}].flatMap((t) => Object.values(t))), ...cited.flatMap((e) => (e.terms ?? []).flatMap((t) => [t.term, t.romanization, t.gloss])), ...alongside].join("。").normalize("NFKC"));
  if (CLAIMS_YES.test(said) || RELATIVE_DATE.test(said)) return false;

  // A record that only mentions something to say it isn't so ("not only in the mountains") can't be cited for it.
  const denied = cited.flatMap((e) => e.denies ?? []);
  for (const clause of said.split(/[，。;；!！?？\n]|[,.](?!\d)/)) {
    const mentions = denied.some((d) => clause.includes(d));
    if (mentions ? !NEGATES.test(clause) && !REFUTES.test(clause) : NEGATES.test(clause)) return false;
  }

  const given = numbers(source).found;
  const { found, rest } = numbers(said);
  if (!found.every(({ n, unit }) => given.some((g) => g.n === n && (!unit || g.unit === unit)))) return false;

  const allowed = ALSO.filter(([re]) => re.test(source)).flatMap(([, words]) => words.split(" "));
  const words = new Set([...(source.match(/[a-z][a-z']*/g) ?? []), ...allowed].map(stem));
  if (!(rest.match(/[a-z][a-z']*/g) ?? []).every((w) => GLUE_EN.has(w) || words.has(stem(w)))) return false;

  // Chinese has no spaces: a run is supported when it can be cut entirely into the record's own strings and allowed words.
  const alone = source.split(/[^\u4e00-\u9fff]+|[與和用]/).filter((s) => s.length === 1);
  const vocabulary = new Set([...GLUE_ZH, ...allowed, ...alone]);
  return (rest.match(/[\u4e00-\u9fff]+/g) ?? []).every((run) => {
    const reaches = [true];
    for (let end = 1; end <= run.length; end++)
      reaches[end] = Array.from({ length: end }, (_, i) => i).some((i) => reaches[i] && (vocabulary.has(run.slice(i, end)) || (end - i > 1 && source.includes(run.slice(i, end)))));
    return reaches[run.length];
  });
}
