import "server-only";
import { isIPv6 } from "node:net";
import { dayStart, sharedStore, tagOf, takeShared, today } from "../shared-count";

/**
 * Daily allowance for the platform's own AI key (people with their own key are not counted).
 * One use = one call to the AI provider. The day rolls over at 00:00 UTC, like the visitor quota.
 *
 *  - person:  one browser (the anonymous session id); not counted on exhibit screens, which many people share
 *  - network: one address — a classroom or exhibition shares it, so it is higher
 *  - total:   the whole site
 *
 * Uses are counted in the existing `qa_logs` table, so every server instance shares one count.
 * Without Supabase the platform key works only in local development (counted in memory).
 */
export const PLATFORM_LIMITS = { person: 40, network: 120, total: 200 };

export type UsageCheck = { ok: true } | { ok: false; reason: "person" | "network" | "total" | "unavailable" };
export interface Caller {
  userId: string | null; // null = a shared exhibit screen
  address: string;
}

const TOTAL_TAG = "platform-ai";

/** Vercel sets x-forwarded-for itself. IPv6 callers own a whole /64, so count that. */
export function addressOf(headers: Headers): string {
  const ip = (headers.get("x-forwarded-for") ?? "").split(",")[0].trim();
  return isIPv6(ip) && !ip.includes(".") ? expandV6(ip).slice(0, 4).join(":") : ip || "unknown";
}
function expandV6(ip: string): string[] {
  const [a, b] = ip.split("::").map((s) => (s ? s.split(":") : []));
  const groups = b ? [...a, ...Array<string>(8 - a.length - b.length).fill("0"), ...b] : a;
  return groups.map((g) => parseInt(g, 16).toString(16));
}

function limitsFor(secret: string, c: Caller) {
  const since = dayStart();
  return [
    ...(c.userId ? [{ tag: tagOf(secret, "person", c.userId), max: PLATFORM_LIMITS.person, since, reason: "person" as const }] : []),
    { tag: tagOf(secret, "network", c.address), max: PLATFORM_LIMITS.network, since, reason: "network" as const },
    { tag: TOTAL_TAG, max: PLATFORM_LIMITS.total, since, reason: "total" as const },
  ];
}

/** On a deployed site the platform key needs the shared count; without it the demo engine answers. */
export const platformKeyAllowed = () => sharedStore() !== null || process.env.NODE_ENV !== "production";

/** Counts one use before the AI is called. */
export async function takePlatformUse(caller: Caller): Promise<UsageCheck> {
  const store = sharedStore();
  if (!store) return platformKeyAllowed() ? takeLocal(caller) : { ok: false, reason: "unavailable" };
  try {
    const taken = await takeShared(store, "(platform ai use)", limitsFor(store.key, caller));
    return taken.ok ? { ok: true } : taken;
  } catch (err) {
    // The count can't be checked, so the platform key is not used; the demo engine answers.
    console.error(`[platform-ai] usage check failed: ${(err as Error).message.slice(0, 120)}`);
    return { ok: false, reason: "unavailable" };
  }
}

let localDay = "";
const local = new Map<string, number>();
export const resetLocalUsage = () => local.clear();

function takeLocal(caller: Caller): UsageCheck {
  if (localDay !== today()) {
    localDay = today();
    local.clear();
  }
  const limits = limitsFor("local", caller);
  const full = limits.find((l) => (local.get(l.tag) ?? 0) >= l.max);
  if (full) return { ok: false, reason: full.reason };
  for (const l of limits) local.set(l.tag, (local.get(l.tag) ?? 0) + 1);
  return { ok: true };
}
