import "server-only";
import { createHmac } from "node:crypto";

/**
 * One count shared by every server instance, kept in the existing `qa_logs` table (service role only).
 * A use is one row whose `node_scope` holds a tag per limit; no question text, address or email is stored.
 */
export interface Limit<R extends string> {
  tag: string;
  max: number;
  since: string; // ISO time: rows from here on are counted
  reason: R;
}
export type Taken<R extends string> = { ok: true; undo: () => Promise<void> } | { ok: false; reason: R };

export function sharedStore(): { base: string; key: string } | null {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  return url && key ? { base: url.replace(/\/$/, ""), key } : null;
}

export const today = () => new Date().toISOString().slice(0, 10);
export const dayStart = () => `${today()}T00:00:00Z`;

/** Keyed hash that changes every day: enough to count, not to recognise anyone later. */
export const tagOf = (secret: string, kind: string, value: string) =>
  `${kind}-${createHmac("sha256", secret).update(`${today()}|${kind}|${value}`).digest("hex").slice(0, 32)}`;

/** Takes one use, or says which limit is full. Throws when the store can't be reached. */
export async function takeShared<R extends string>({ base, key }: { base: string; key: string }, label: string, limits: Limit<R>[]): Promise<Taken<R>> {
  const call = async (method: string, params: Record<string, string>, extra: { prefer?: string; body?: unknown } = {}) => {
    const res = await fetch(`${base}/rest/v1/qa_logs?${new URLSearchParams(params)}`, {
      method,
      headers: { apikey: key, authorization: `Bearer ${key}`, "content-type": "application/json", ...(extra.prefer ? { prefer: extra.prefer } : {}) },
      body: extra.body ? JSON.stringify(extra.body) : undefined,
      cache: "no-store",
      signal: AbortSignal.timeout(5_000),
    });
    if (!res.ok) throw new Error(`usage store ${res.status}`);
    return res;
  };
  const count = async (l: Limit<R>, upTo?: number) => {
    const res = await call("HEAD", { select: "id", node_scope: `cs.{${l.tag}}`, created_at: `gte.${l.since}`, ...(upTo ? { id: `lte.${upTo}` } : {}) }, { prefer: "count=exact" });
    const n = Number(res.headers.get("content-range")?.split("/")[1] || NaN);
    if (!Number.isInteger(n)) throw new Error("usage store gave no count");
    return n;
  };

  // Already used up: stop here, so refused calls never eat into anyone else's allowance.
  const before = await Promise.all(limits.map((l) => count(l)));
  const full = limits.find((l, i) => before[i] >= l.max);
  if (full) return { ok: false, reason: full.reason };

  // Write first, then count up to our own row: simultaneous calls can't all take the last use.
  const row = { question: label, node_scope: limits.map((l) => l.tag) };
  const [{ id }] = (await (await call("POST", { select: "id" }, { prefer: "return=representation", body: row })).json()) as { id: number }[];
  const undo = async () => void (await call("DELETE", { id: `eq.${id}` }));
  const after = await Promise.all(limits.map((l) => count(l, id)));
  const over = limits.find((l, i) => after[i] > l.max);
  if (!over) return { ok: true, undo };
  await undo();
  return { ok: false, reason: over.reason };
}
