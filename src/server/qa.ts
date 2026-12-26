import "server-only";
import { baselineAnswers, demoQuestions, WEIR } from "@/data/xinwu";
import { readQuestion, YES_NO } from "./answerable";
import { supportedBy } from "./grounded";
import { listIndexableEntities, listEntities, listRelations } from "./repo";
import { engineOf, PlatformLimitError, type AiClient, type EngineInfo } from "./ai/llm";
import type { Entity } from "@/lib/types";

export interface Citation {
  id: string;
  nodeSlug: string;
  label: string;
  /** How the record is catalogued, for those who want it. */
  note?: string;
}
export interface QaResult {
  answer: string;
  citations: Citation[];
  grounded: boolean;
  mode: "llm" | "demo";
  engine: EngineInfo;
  aiError?: string;
  baseline?: { answer: string; error: string };
  guard?: string;
}

const norm = (s: string) => s.toLowerCase();

function bigrams(s: string) {
  // CJK only: Latin letter pairs match almost everything and add noise.
  const t = norm(s).replace(/[^\u4e00-\u9fff]/g, "");
  const out = new Set<string>();
  for (let i = 0; i < t.length - 1; i++) out.add(t.slice(i, i + 2));
  return out;
}

/** How many entities share a keyword: common words (e.g. 石滬) weigh less. */
function docFreq(pool: Entity[]) {
  const df = new Map<string, number>();
  for (const e of pool) for (const k of new Set(e.keywords.map(norm))) df.set(k, (df.get(k) ?? 0) + 1);
  return df;
}

/** The node's own topic appears in almost every question, so it carries little signal. */
const TOPIC_TERMS = new Set(["石滬", "stone weir"]);

function score(q: string, e: Entity, df: Map<string, number>) {
  const nq = norm(q);
  let s = 0;
  for (const k of e.keywords) {
    const nk = norm(k);
    if (!nq.includes(nk)) continue;
    s += TOPIC_TERMS.has(nk) ? 1 : 3 + Math.min(nk.length, 4) / (df.get(nk) ?? 1);
  }
  // Intent: "what is it called" questions favour records that carry local-language terms.
  if (e.terms?.length && /(怎麼說|怎麼稱呼|叫什麼|叫做|說法|詞彙|how do you say|what.*call|\bcall|term|word)/i.test(q)) s += 3;
  const qb = bigrams(q);
  const lb = bigrams(`${e.label["zh-Hant"] ?? ""}${e.label.en ?? ""}`);
  for (const b of qb) if (lb.has(b)) s += 1;
  return s;
}

export async function retrieve(question: string, nodeSlugs?: string[], k = 4) {
  const pool = await listIndexableEntities(nodeSlugs);
  const df = docFreq(pool);
  const ranked = pool
    .map((e) => ({ e, s: score(question, e, df) }))
    .filter((x) => x.s >= 3)
    .sort((a, b) => b.s - a.s)
    .slice(0, k)
    .map((x) => x.e);
  if (ranked.length) return ranked;
  // "What is a stone weir?" — fall back to the topic object itself.
  const nq = norm(question);
  return [...TOPIC_TERMS].some((t) => nq.includes(t)) ? pool.filter((e) => e.crmClass === "E22" && [...TOPIC_TERMS].some((t) => norm(e.label["zh-Hant"] ?? "").includes(t))).slice(0, 1) : [];
}

/** "What does 流水來 mean?" is an English question. */
const askedIn = (q: string) => ((q.match(/[\u4e00-\u9fff]/g)?.length ?? 0) > (q.match(/[a-z]+/gi)?.length ?? 0) ? "zh-Hant" : "en");

const NOT_IN_RECORDS = "NOT_IN_RECORDS";
const ADMITS =
  /(沒有?|未|並未|並無|無法|不能|不(知道|清楚|確定)|找不到|查不到|不足以).{0,16}(提到|提及|提供|記載|記錄|紀錄|寫|說明|說|包含|資料|資訊|內容|答案|回答|得知|確認|判斷|知道|足夠)|不知道|不清楚|\b(not|no|n't|never|cannot|unable|without|insufficient)\b.*\b(mention|say|state|specif|include|contain|provide|cover|record|information|detail|enough|answer|address|indicate|describe|know|tell|determine|find)|n't (mention|say|state|specify|include|contain|provide|cover|record|answer|address|indicate|describe|know|tell)|\b(silent|insufficient)\b/i;

/** An apology, "according to the records", or the question said again. */
const LEAD_IN = /^(很?抱歉|對不起|根據|依據?|關於|至於|對於|針對|因此|所以)|(紀錄|資料)(中|裡|內|來看)?$|誰|什麼|哪|多少|幾|何時|為何|如何|怎麼|是否|^(i'?m |we'?re )?(very )?sorry\W*$|^unfortunately\W*$/i;

/**
 * The AI says plainly that the records don't have it, and nothing else. There is nothing to cite then, so it is
 * shown as "not enough information" rather than as a failed answer. One sentence that says more makes it an answer,
 * which needs its sources like any other.
 */
export function admitsNotKnowing(text: string) {
  const said = text.replace(/\[[A-Z0-9-]+\]/g, "").replace(/’/g, "'").trim();
  if (said.replace(/[.。\s]/g, "") === NOT_IN_RECORDS) return true;
  const parts = said.split(/[。！？!?\n；;，]+|\.(?:\s|$)|(?=但是?|不過|然而|\bbut\b|\bhowever\b|\balthough\b|\bthough\b)/i).filter((p) => /[\p{L}\p{N}]/u.test(p));
  return parts.some((p) => ADMITS.test(p)) && parts.every((p) => ADMITS.test(p) || LEAD_IN.test(p.trim()));
}

const NAMED_FIRST = new Set<Entity["crmClass"]>(["E39", "E53"]);

/** Coordinates by any name; asked about anything here, the reply is the same. */
const COORDS_RE = /[座坐][標标]|經緯|[經緯]度|[東西]經|[南北]緯|衛星定位|定位點|\bgps\b|\bgpx\b|\bkml\b|(?<!\b(who|to|they|volunteers?|locals|people) )\bcoordinates?\b(?! (the|with|volunteers|patrols?))|\b(lat|lng|latitude|longitude)s?\b|twd ?\d\d/i;
const PRECISE_RE = /(精確|確切|準確|詳細).{0,4}(位置|地點|地址|點位|在哪)|(遺構|石滬).{0,2}點位|(exact|precise)(ly)? (location|position|spot|place|address|where)|where (exactly|precisely)/i;
/** Asking for something to put into a map is asking for the same thing. */
const MAP_RE = /(?<!文化|角色|市場|自我|品牌)定位|導航|(google|谷歌|估狗)\s*(地圖|maps?)|地圖.{0,4}(標|位置|連結|哪裡)|\b(map|location) (pin|link)s?\b|\b(drop|send|share)\b.*\bpin\b|\bplus codes?\b|\bdecimal degrees\b|\bnavigat(e|ing|ion) (to|there)\b|\bwhat3words\b/i;

/** Numbers written the way a position is. Nothing on record looks like this, so a reply that does is not shown. */
const NUM = "[\\d〇零一二三四五六七八九十百]";
const POSITION_RES = [
  /\d\.\d{3,}/, // 24.97123
  /\d\.\d+\s*(?:[,;/、，]|和|與|及|\band\b|\s)\s*-?\d{1,3}\.\d+/i, // 24.97, 121.01
  /\d\s*[°º˚]|\d\s*度\s*\d+(?:\.\d+)?\s*分|\d\s*degrees?\b/i, // 24°58'
  new RegExp(`(?:[東西]經|[南北]緯|[經緯]度)[^\\d。]{0,6}${NUM}`), // 北緯 24、緯度是二十四
  /\b(?:latitude|longitude|lat|lng|lon)\b\D{0,12}\d/i,
  /\d\s*(?:north|south|east|west)\b/i,
  /\d\s?[NS]\W{0,3}\d{1,3}(?:\.\d+)?\s?[EW]\b|\b[NS]\s?\d{1,2}(?:\.\d+)?\W{1,3}[EW]\s?\d/, // 25N 121E
  /[〇零一二三四五六七八九十]點[〇零一二三四五六七八九]{2,}/, // 二十四點九七
  /\b\d{6,7}\s*[,;/、，\s]\s*\d{6,7}\b/, // grid numbers
  /\b[xy]\s*[=:：]\s*\d/i, // x=250123
  /\d\.\d+\s*度|\d\.\d+\D{1,8}\d{2,3}\.\d/, // 24.97 度、24.97 跟 121.01
  /\b[NSEW]\s?\d{1,3}(?:\s+|\.)\d/, // N24 58.2
  /\d\s*點\s*\d/, // 24 點 97
  /\b[23456789CFGHJMPQRVWX]{4,8}\+[23456789CFGHJMPQRVWX]{2,3}\b/i, // plus code
  /(?:maps?\.app|goo\.gl|\/maps?\b|maps\.|openstreetmap|what3words|plus code)/i,
];
export const showsPosition = (text: string) => POSITION_RES.some((re) => re.test(text.normalize("NFKC")));

/** The public place each record is linked to ("located in"). */
async function placesOf(entities: Entity[], pool: Entity[]) {
  const places = new Map<string, Entity>();
  for (const slug of new Set(entities.map((e) => e.nodeSlug)))
    for (const r of await listRelations(slug)) {
      const place = (r.property === "P53" || r.property === "P89") && pool.find((e) => e.id === r.to && e.crmClass === "E53");
      if (place) places.set(r.from, place);
    }
  return places;
}

export async function answer(question: string, opts: { nodeSlugs?: string[]; lang?: "zh-Hant" | "en"; ai?: AiClient | null } = {}): Promise<QaResult> {
  const ai = opts.ai ?? null;
  const demo = engineOf(null);
  const lang = opts.lang ?? askedIn(question);
  const open = await listIndexableEntities(opts.nodeSlugs);
  const { kind, subjects, records, guess } = readQuestion(question, open);
  // "Was it a police dormitory?" and "who lived there?" are not the question the paper recorded an answer to.
  const baselineHit = guess || YES_NO.test(question.trim()) || /誰|\bwho\b/i.test(question) ? undefined : baselineAnswers.find((b) => b.kind === kind && b.subject.test(question) && records.some((e) => e.id === b.record));
  // Beside the paper's mistake goes the record itself, never an AI's wording of it: the two cards must not disagree.
  const baseline = baselineHit ? { answer: baselineHit.answer[lang], error: baselineHit.error[lang] } : undefined;
  const nodeTag = lang === "zh-Hant" ? "新屋" : "Xinwu";

  // Geo-privacy guard: never reveal restricted coordinates. The weirs' district is public, so "where are they?" gets that too.
  let guard: string | undefined;
  const aboutWeirs = !subjects.length || subjects.some((t) => WEIR.some((w) => norm(w) === t));
  const asked = question.normalize("NFKC");
  const coordinates = [COORDS_RE, PRECISE_RE, MAP_RE].some((re) => re.test(asked)) || showsPosition(asked);
  if (coordinates || (kind === "where" && records.some((e) => e.id === "OB-01"))) {
    const restricted = (await listEntities("xinwu")).filter((e) => e.governance.geoTier === "restricted");
    if (restricted.length)
      guard =
        lang === "zh-Hant"
          ? `這裡介紹的${aboutWeirs ? "石滬" : "地點"}在桃園市新屋區。紀錄只公開到行政區，精確座標不公開［新屋・X-PL-XINWU］。`
          : `The ${aboutWeirs ? "stone weirs" : "places"} described here are in Xinwu District, Taoyuan. Only the district is public; precise coordinates are never disclosed [Xinwu · X-PL-XINWU].`;
  }

  // The demo engine shows records as they are, so it only takes those that answer the question themselves.
  // The AI reads related records too and judges for itself.
  const demoHits = guard ? [] : records;
  const hits = ai && !guard ? [...new Set([...demoHits, ...(await retrieve(question, opts.nodeSlugs))])].slice(0, 4) : demoHits;
  /** What to bear in mind about a record that is part of the answer. */
  const cautions = (list: Entity[]) => [...new Set(list.flatMap((e) => e.caution?.[lang] ?? []))].map((c) => `\n${c}`).join("");
  const cite = (list: Entity[]): Citation[] => list.map((e) => ({ id: e.id, nodeSlug: e.nodeSlug, label: e.label[lang] ?? e.label["zh-Hant"] ?? e.id, note: e.note?.[lang] }));
  const noAnswer = (aiError?: string): QaResult => ({
    answer:
      guard ??
      (lang === "zh-Hant"
        ? "目前資料庫中沒有足夠的資訊回答這個問題。可以換個問法，或試試上面那幾題。"
        : "There is not enough information in the records to answer this. Try asking another way, or pick one of the questions above."),
    citations: guard ? [{ id: "X-PL-XINWU", nodeSlug: "xinwu", label: lang === "zh-Hant" ? "桃園市新屋區" : "Xinwu District, Taoyuan" }] : [],
    grounded: Boolean(guard),
    mode: "demo",
    engine: demo,
    aiError,
    guard,
  });

  if (!hits.length) return noAnswer();

  let aiError: string | undefined;
  if (ai && !baseline) {
    try {
      const located = await placesOf(hits, open);
      const context = hits
        .map((e) => [`[${e.id}] (${e.crmClass}) ${e.label["zh-Hant"]} / ${e.label.en}`, e.description["zh-Hant"], e.description.en, e.note && `Cataloguing note: ${e.note["zh-Hant"]} / ${e.note.en}`, located.has(e.id) && `Located in: ${located.get(e.id)!.label["zh-Hant"]} / ${located.get(e.id)!.label.en}`].filter(Boolean).join("\n"))
        .join("\n\n");
      const system = `You answer questions about maritime cultural heritage using ONLY the governed records provided.
Rules:
- Every factual sentence must end with a citation like [PL-03] using record IDs from the context.
- Never add facts, numbers or ingredients that are not in the records. If the records do not answer the question, reply with only: ${NOT_IN_RECORDS}
- Write for a general visitor: the first sentence answers in everyday words. Use a cataloguing note only when the question is about how the record is catalogued.
- Keep local-language terms (e.g. Hakka 石塭) verbatim.
- Never reveal precise coordinates.
- If the question assumes something the records contradict, say what the records say instead.
- Answer in ${lang === "zh-Hant" ? "Traditional Chinese" : "English"}, in 1-4 sentences.`;
      const text = await ai.chat(system, [{ role: "user", content: `Records:\n${context}\n\nQuestion: ${question}` }], 500);
      const unknown = admitsNotKnowing(text);
      if (unknown && !demoHits.length) return { ...noAnswer(), mode: "llm", engine: engineOf(ai) };
      const cited = [...text.matchAll(/\[([A-Z0-9-]+)\]/g)].map((m) => m[1]);
      const sources = hits.filter((h) => cited.includes(h.id));
      const places = sources.flatMap((e) => Object.values(located.get(e.id)?.label ?? {}).filter((l) => l !== undefined));
      const valid = !unknown && !showsPosition(text) && cited.length > 0 && cited.every((c) => sources.some((e) => e.id === c)) && supportedBy(text, sources, places);
      if (valid) return { answer: text + cautions(sources), citations: cite(sources), grounded: true, mode: "llm", engine: engineOf(ai), guard };
      // When the AI finds nothing but a record does answer, the record is shown and there is nothing to explain.
      if (!unknown) aiError = lang === "zh-Hant" ? "AI 這次的回答對不上紀錄，所以沒有採用。" : "The AI's answer didn't match the records, so it isn't shown.";
    } catch (err) {
      aiError = describeAiError(err, lang === "zh-Hant" ? "zh" : "en", ai.source);
    }
  }

  if (!demoHits.length) return noAnswer(aiError);
  const found = [...demoHits].sort((a, b) => Number(b.id === baselineHit?.record) - Number(a.id === baselineHit?.record)).slice(0, 2);
  const places = kind === "where" ? await placesOf(found, open) : new Map<string, Entity>();
  const name = (e: Entity) => e.label[lang] ?? e.label["zh-Hant"] ?? e.id;
  const body = found
    .map((e) => {
      const place = places.get(e.id);
      if (place) return lang === "zh-Hant" ? `${name(e)}在${name(place)}。紀錄只寫到行政區，沒有更詳細的位置。［${nodeTag}・${e.id}］` : `${name(e)} is in ${name(place)}. The records give the district only.［${nodeTag}・${e.id}］`;
      const text = e.description[lang] ?? e.description["zh-Hant"] ?? "";
      // People and places: the name itself is often the answer ("who wrote it?"), so say it when the text doesn't.
      const says = norm(text).includes(norm(name(e).replace(/\s*[（(,].*$/, "")));
      return `${NAMED_FIRST.has(e.crmClass) && !says ? `${name(e)}${lang === "zh-Hant" ? "：" : ": "}` : ""}${text}［${nodeTag}・${e.id}］`;
    })
    .join("\n\n");
  const lead = !guess ? "" : lang === "zh-Hant" ? "紀錄寫的是：" : "What the records say: ";
  const shown = [...new Set([...found, ...found.flatMap((e) => places.get(e.id) ?? [])])];
  return { answer: lead + body + cautions(found), citations: cite(shown), grounded: true, mode: "demo", engine: demo, aiError, baseline, guard };
}

/** As the page sends it, or typed by hand without the question mark. */
const bare = (q: string) => q.trim().replace(/[?？\s]+$/u, "").toLowerCase();
const suggested = new Set(Object.values(demoQuestions).flat().map(bare));

/** The suggested questions are what everyone asks first, so the records answer them, the same way every time: no AI, nothing remembered. */
export function answerVisitor(question: string, opts: Parameters<typeof answer>[1] = {}): Promise<QaResult> {
  return answer(question, suggested.has(bare(question)) ? { ...opts, ai: null } : opts);
}

/** Advice about keys and models only makes sense to someone using their own key; for the platform key it is just unavailable. */
export function describeAiError(err: unknown, lang: "zh" | "en", source: AiClient["source"], tool: "ask" | "interview" = "ask"): string {
  const status = (err as { status?: number })?.status;
  // What happens instead, in words that hold whether or not the records had an answer.
  const instead = {
    ask: { zh: "，已經直接查資料回答。", en: ", so this comes straight from the records." },
    interview: { zh: "，訪談可以照常繼續。", en: ", but you can carry on with the interview." },
  }[tool][lang];
  const m = {
    zh: {
      auth: `你的 AI 金鑰無效或沒有權限${instead}請到「AI 設定」檢查。`,
      rate: `你的 AI 金鑰達到用量或速率上限${instead}`,
      model: `所選的模型無法使用${instead}請到「AI 設定」換一個模型。`,
      down: `AI 服務暫時無法使用${instead}`,
      person: `你今天的 AI 次數用完了${instead}`,
      network: `這個網路今天的 AI 次數用完了${instead}`,
      total: `本站今天的 AI 次數用完了${instead}`,
      sharedScreen: `今天的 AI 次數用完了${instead}`,
    },
    en: {
      auth: `Your AI key is invalid or lacks permission${instead} Check it in AI settings.`,
      rate: `Your AI key hit a usage or rate limit${instead}`,
      model: `The selected model isn't available${instead} Pick another one in AI settings.`,
      down: `The AI service is temporarily unavailable${instead}`,
      person: `You've used today's AI turns${instead}`,
      network: `This network has used today's AI turns${instead}`,
      total: `This site has used today's AI turns${instead}`,
      sharedScreen: `Today's AI turns are used up${instead}`,
    },
  }[lang];
  if (err instanceof PlatformLimitError) return err.reason === "unavailable" ? m.down : err.sharedScreen ? m.sharedScreen : m[err.reason];
  if (source === "platform") {
    console.error(`[platform-ai] call failed: ${status ?? (err as Error)?.name}`);
    return m.down;
  }
  if (status === 401 || status === 403) return m.auth;
  if (status === 429) return m.rate;
  if (status === 404 || status === 400) return m.model;
  return m.down;
}
