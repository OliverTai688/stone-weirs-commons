"use client";

import { useEffect, useRef, useState } from "react";
import { Check, Mic, Play } from "lucide-react";
import { engineLabel, type Engine } from "@/components/ask/AskBox";
import { Link, useApi, useI18n } from "@/i18n/client";
import { fmt } from "@/i18n/config";
import { LazyConceptGraph as ConceptGraph } from "@/components/graph/LazyConceptGraph";
import { crmMeta } from "@/lib/crm";
import { demoScript, emptyState, facetLabels, openingQuestion, type Facet, type InterviewState, type Turn } from "@/lib/interview";

/** The story someone chose to keep in this browser. Nothing is sent anywhere. */
const SAVED = "interview_saved";

export function InterviewTool() {
  const { t, lang: uiLang } = useI18n();
  const iv = t.interview;
  const api = useApi();
  const [lang, setLang] = useState<"zh" | "en">(uiLang);
  const [turns, setTurns] = useState<Turn[]>([{ role: "ai", content: openingQuestion[uiLang] }]);
  const [state, setState] = useState<InterviewState>(emptyState());
  const [input, setInput] = useState("");
  const [busy, setBusy] = useState(false);
  const [engine, setEngine] = useState<Engine | null>(null);
  const [aiError, setAiError] = useState<string | undefined>();
  const [sel, setSel] = useState<string | null>(null);
  const [playing, setPlaying] = useState(false);
  const [note, setNote] = useState<"saved" | "resumed" | "saveFailed" | "copied" | "copyFailed" | null>(null);
  const [kept, setKept] = useState(false);
  const chatEnd = useRef<HTMLDivElement>(null);
  const box = useRef<HTMLTextAreaElement>(null);
  const stateRef = useRef(state);
  const turnsRef = useRef(turns);
  useEffect(() => {
    stateRef.current = state;
    turnsRef.current = turns;
  }, [state, turns]);

  useEffect(() => {
    // The box can be typed in before this script arrives: pick up what is already there
    if (box.current?.value) setInput(box.current.value);
    try {
      const saved = JSON.parse(localStorage.getItem(SAVED) ?? "null") as { lang: "zh" | "en"; turns: Turn[]; state: InterviewState } | null;
      if (!saved?.turns?.length || !saved.state?.entities) return;
      setLang(saved.lang);
      setTurns(saved.turns);
      setState(saved.state);
      setKept(true);
      setNote("resumed");
    } catch {}
  }, []);

  useEffect(() => {
    chatEnd.current?.scrollIntoView({ behavior: "smooth", block: "nearest" });
  }, [turns]);

  async function send(text: string) {
    if (!text.trim()) return;
    setNote(null);
    setBusy(true);
    const next: Turn[] = [...turnsRef.current, { role: "user", content: text }];
    setTurns(next);
    setInput("");
    try {
      const res = await api("/api/interview", { method: "POST", body: JSON.stringify({ turns: next, state: stateRef.current, lang }) });
      const data = (await res.json()) as { state: InterviewState; question: string; engine: Engine; aiError?: string };
      setState(data.state);
      setEngine(data.engine);
      setAiError(data.aiError);
      setTurns([...next, { role: "ai", content: data.question }]);
    } catch {
      setTurns([...next, { role: "ai", content: iv.failed }]);
    } finally {
      setBusy(false);
    }
  }

  async function playDemo() {
    reset();
    setPlaying(true);
    await new Promise((r) => setTimeout(r, 300));
    for (const line of demoScript[lang]) {
      await send(line);
      await new Promise((r) => setTimeout(r, 900));
    }
    setPlaying(false);
  }

  function reset() {
    const first: Turn[] = [{ role: "ai", content: openingQuestion[lang] }];
    setTurns(first);
    turnsRef.current = first;
    const s = emptyState();
    setState(s);
    stateRef.current = s;
    setSel(null);
    setNote(null);
  }

  const hasStory = turns.some((x) => x.role === "user");
  const storyText = () => turns.map((x) => `${x.role === "ai" ? "AI" : iv.you}${uiLang === "zh" ? "：" : ": "}${x.content}`).join("\n\n");

  function save() {
    try {
      localStorage.setItem(SAVED, JSON.stringify({ lang, turns, state }));
      setKept(true);
      setNote("saved");
    } catch {
      setNote("saveFailed");
    }
  }
  function forget() {
    try { localStorage.removeItem(SAVED); } catch {}
    setKept(false);
    setNote(null);
  }
  async function copy() {
    try {
      await navigator.clipboard.writeText(storyText());
      setNote("copied");
    } catch {
      setNote("copyFailed");
    }
  }
  function download(content: string, type: string, name: string) {
    const a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob([content], { type }));
    a.download = name;
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  }

  const toggleConfirm = (id: string) =>
    setState((s) => ({ ...s, entities: s.entities.map((e) => (e.id === id ? { ...e, confirmed: !e.confirmed } : e)), relations: s.relations.map((r) => (r.from === id || r.to === id ? { ...r, confirmed: true } : r)) }));
  const remove = (id: string) =>
    setState((s) => ({ ...s, entities: s.entities.filter((e) => e.id !== id), relations: s.relations.filter((r) => r.from !== id && r.to !== id) }));

  function exportJsonLd() {
    const doc = {
      "@context": { crm: "http://www.cidoc-crm.org/cidoc-crm/", prov: "http://www.w3.org/ns/prov#", rdfs: "http://www.w3.org/2000/01/rdf-schema#" },
      "@graph": [
        ...state.entities.map((e) => ({ "@id": `_:${e.id}`, "@type": `crm:${e.crmClass}`, "rdfs:label": e.label, "prov:wasDerivedFrom": { "prov:value": e.sourceQuote }, confirmed: e.confirmed })),
        ...state.relations.map((r) => ({ "@id": `_:${r.from}`, [`crm:${r.property}`]: { "@id": `_:${r.to}` } })),
      ],
    };
    download(JSON.stringify(doc, null, 2), "application/ld+json", "story-concept-graph.jsonld");
  }

  const e = state.entities.find((x) => x.id === sel);
  const facets = Object.keys(facetLabels) as Facet[];
  const done = facets.filter((f) => state.coverage[f]).length;

  return (
    <div className="grid gap-5 lg:grid-cols-[420px_1fr]">
      {/* Chat */}
      <section className="card flex h-[72svh] min-h-[460px] flex-col !p-0 md:h-[680px]">
        <div className="flex items-center justify-between border-b border-slate-100 px-4 py-3">
          <div>
            <p className="text-sm font-bold">{iv.panelTitle}</p>
            <p className="text-xs text-slate-500">
              {engine ? engineLabel(engine, iv.engine) : iv.ready}
              {(!engine || engine.kind === "demo") && <> ・<Link href="/settings/ai" className="text-tide hover:underline">{iv.addKey}</Link></>}
            </p>
            {aiError && <p className="text-xs text-amber-700">{aiError}</p>}
          </div>
          <select value={lang} onChange={(ev) => { const l = ev.target.value as "zh" | "en"; setLang(l); if (turnsRef.current.length === 1) { const first: Turn[] = [{ role: "ai", content: openingQuestion[l] }]; setTurns(first); turnsRef.current = first; } }} className="rounded-lg border border-slate-200 px-2 py-1 text-xs" aria-label={iv.langLabel}>
            <option value="zh">中文</option>
            <option value="en">English</option>
          </select>
        </div>
        <div className="flex-1 space-y-3 overflow-y-auto px-4 py-4">
          {turns.map((t, i) => (
            <div key={i} className={`flex ${t.role === "user" ? "justify-end" : ""}`}>
              <p className={`max-w-[85%] whitespace-pre-line rounded-2xl px-3.5 py-2.5 text-sm leading-relaxed ${t.role === "user" ? "bg-navy text-white" : "bg-foam text-ink"}`}>{t.content}</p>
            </div>
          ))}
          {busy && <p className="text-xs text-slate-400">{iv.thinking}</p>}
          <div ref={chatEnd} />
        </div>
        <form onSubmit={(ev) => { ev.preventDefault(); send(input); }} className="border-t border-slate-100 p-3">
          <textarea ref={box} value={input} onChange={(ev) => setInput(ev.target.value)} rows={3} placeholder={iv.placeholder} className="w-full resize-none rounded-xl border border-slate-200 p-3 text-sm outline-none focus:border-tide" disabled={busy || playing}
            onKeyDown={(ev) => { if (ev.key === "Enter" && (ev.metaKey || ev.ctrlKey)) { ev.preventDefault(); send(input); } }} />
          <div className="mt-2 flex flex-wrap items-center justify-between gap-2">
            <div className="flex gap-2">
              <button type="button" onClick={playDemo} disabled={busy || playing} className="btn-outline !gap-1.5 !px-3 !py-1.5 text-xs"><Play aria-hidden className="h-3.5 w-3.5" />{iv.playDemo}</button>
              <button type="button" disabled title={iv.uploadHint} className="btn-outline !gap-1.5 !px-3 !py-1.5 text-xs opacity-50"><Mic aria-hidden className="h-3.5 w-3.5" />{iv.upload}</button>
            </div>
            <button className="btn-dark !px-4 !py-1.5" disabled={busy || playing || !input.trim()}>{iv.send}</button>
          </div>
        </form>
      </section>

      {/* Graph */}
      <section>
        <div className="mb-3 flex flex-wrap items-center gap-2">
          {facets.map((f) => (
            <span key={f} className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-medium ${state.coverage[f] ? "bg-tide text-white" : "bg-slate-100 text-slate-500"}`}>
              {state.coverage[f] && <Check aria-hidden className="h-3 w-3" />}{t.facets[f]}
            </span>
          ))}
          <span className="ml-auto text-xs text-slate-500">{fmt(iv.done, { done, total: facets.length })}</span>
        </div>
        {state.entities.length ? (
          <ConceptGraph
            entities={state.entities.map((x) => ({ id: x.id, crmClass: x.crmClass, label: x.label, confirmed: x.confirmed }))}
            relations={state.relations}
            selected={sel}
            onSelect={setSel}
            height="clamp(340px, 56vh, 480px)"
          />
        ) : (
          <div className="flex h-[clamp(240px,40vh,480px)] items-center justify-center rounded-2xl border border-dashed border-slate-300 px-4 text-center text-sm text-slate-500">
            {iv.empty1}<br />{iv.empty2}
          </div>
        )}
        <div className="mt-3 grid gap-3 md:grid-cols-[1fr_auto]">
          <div className="card !p-4 text-sm">
            {e ? (
              <>
                <p className="text-xs font-bold" style={{ color: crmMeta[e.crmClass].color }}>{e.crmClass} {t.crm[e.crmClass]}・{e.confirmed ? iv.confirmed : iv.unconfirmed}</p>
                <p className="mt-1 font-bold">{e.label}</p>
                {e.description && e.description !== e.sourceQuote && <p className="mt-1 text-slate-600">{e.description}</p>}
                <p className="mt-2 rounded-lg bg-sand p-2 text-xs text-slate-700"><span className="font-semibold">{iv.sourceSaid}</span>「{e.sourceQuote}」</p>
                <div className="mt-2 flex gap-2">
                  <button type="button" onClick={() => toggleConfirm(e.id)} className="btn-outline !gap-1 !px-3 !py-1 text-xs">{e.confirmed ? iv.unconfirm : <><Check aria-hidden className="h-3.5 w-3.5" />{iv.confirm}</>}</button>
                  <button type="button" onClick={() => { remove(e.id); setSel(null); }} className="btn-outline !px-3 !py-1 text-xs !text-red-600">{iv.remove}</button>
                </div>
              </>
            ) : (
              <p className="text-slate-500">{iv.help}</p>
            )}
          </div>
          <div className="md:w-52">
            <div className="flex flex-wrap items-center gap-2 md:flex-col md:items-stretch">
              <button type="button" onClick={save} disabled={!hasStory || busy || playing} className="btn-primary !py-2 text-xs disabled:opacity-50">{iv.save}</button>
              <button type="button" onClick={copy} disabled={!hasStory} className="btn-outline !py-2 text-xs disabled:opacity-50">{iv.copy}</button>
              <button type="button" onClick={() => download(storyText(), "text/plain;charset=utf-8", "story.txt")} disabled={!hasStory} className="btn-outline !py-2 text-xs disabled:opacity-50">{iv.download}</button>
              <button type="button" onClick={exportJsonLd} disabled={!state.entities.length} className="btn-outline !py-2 text-xs disabled:opacity-50">{iv.export}</button>
            </div>
            <p className="mt-2 text-xs leading-relaxed text-slate-600">{iv.notSent}</p>
            <p role="status" className="text-xs leading-relaxed text-slate-600">{note && iv[note]}</p>
            <div className="mt-1 flex gap-4 text-xs text-slate-500">
              <button type="button" onClick={reset} disabled={busy || playing} className="py-1 hover:underline">{iv.restart}</button>
              {kept && <button type="button" onClick={forget} className="py-1 hover:underline">{iv.forget}</button>}
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
