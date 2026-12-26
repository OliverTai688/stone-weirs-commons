import "server-only";
import { nodePageExists } from "@/lib/pages";

/** CSRF guard for state-changing BFF calls: the request must come from this site. */
export function sameOrigin(req: Request): boolean {
  return ownUrl(req, "origin") !== null;
}

/**
 * Asked from an exhibit page, going by the address the browser reports for the page. That page is open to everyone, so
 * this tells a shared screen from a visitor's own browser; it proves nothing about who is asking. The network and
 * site limits hold either way (ai/usage.ts).
 */
export function fromExhibitPage(req: Request): boolean {
  const [, section, slug, more] = ownUrl(req, "referer")?.pathname.replace(/^\/(en|zh)(?=\/)/, "").split("/") ?? [];
  return section === "exhibit" && Boolean(slug) && !more && nodePageExists(section, slug);
}

/** The address in this header, if it is on this site. */
function ownUrl(req: Request, header: "origin" | "referer"): URL | null {
  const value = req.headers.get(header);
  if (!value) return null;
  const host = req.headers.get("x-forwarded-host") ?? req.headers.get("host");
  try {
    const url = new URL(value);
    return url.host === host ? url : null;
  } catch {
    return null;
  }
}

export const forbidden = () => Response.json({ error: "forbidden" }, { status: 403 });
export const bad = (error: string) => Response.json({ error }, { status: 400 });
