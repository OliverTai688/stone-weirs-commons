import { answerVisitor } from "@/server/qa";
import { resolveAi } from "@/server/ai/llm";
import { fromExhibitPage } from "@/server/guard";
import { requireSession } from "@/server/session";

/** BFF: Q&A from the records. The browser never sees which key is used, only the engine label. */
export async function POST(req: Request) {
  const body = (await req.json().catch(() => null)) as { question?: string; nodeSlugs?: string[]; lang?: "zh-Hant" | "en" } | null;
  const { question, nodeSlugs, lang } = body ?? {};
  if (typeof question !== "string" || !question.trim() || (nodeSlugs !== undefined && !Array.isArray(nodeSlugs)) || (lang !== undefined && lang !== "zh-Hant" && lang !== "en") || question.length > 500) return Response.json({ error: "invalid question" }, { status: 400 });
  const session = await requireSession();
  const ai = await resolveAi(session, { sharedScreen: fromExhibitPage(req) });
  // The platform key has daily limits (server/ai/usage.ts).
  // TODO(supabase): enforce the visitor quota (3 custom questions/day) per session — demo questions are exempt — and write qa_logs (user_id = session.userId).
  return Response.json(await answerVisitor(question, { nodeSlugs, lang, ai }));
}
