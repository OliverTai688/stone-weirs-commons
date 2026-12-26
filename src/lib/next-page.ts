import { pageExists } from "./pages";

/** Where to go after signing up: a page of this site, or the welcome page. */
export function nextPage(next: unknown, fallback = "/welcome"): string {
  if (typeof next !== "string" || !next.startsWith("/")) return fallback;
  const site = "http://site.invalid";
  try {
    const url = new URL(next, site);
    const page = url.pathname + url.search + url.hash;
    if (url.origin !== site || page.startsWith("//") || !pageExists(url.pathname)) return fallback;
    return page;
  } catch {
    return fallback;
  }
}
