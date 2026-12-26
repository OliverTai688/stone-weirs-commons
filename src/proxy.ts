import { NextResponse, type NextRequest } from "next/server";
import { defaultLang, isLang, LANG_COOKIE, locales } from "@/i18n/config";
import { nodePageExists, sectionStart } from "@/lib/pages";

/**
 * Locale routing: every page lives under /en or /zh. English is the default;
 * a visitor who switched language before keeps their choice (cookie).
 */
export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const hasLocale = locales.some((l) => pathname === `/${l}` || pathname.startsWith(`/${l}/`));
  if (hasLocale) {
    const [, lang, section, slug, sub] = pathname.split("/");
    const start = section && !slug ? sectionStart(section) : undefined;
    if (start) {
      const url = request.nextUrl.clone();
      url.pathname = `/${lang}${start === "/" ? "" : start}`;
      return NextResponse.redirect(url);
    }
    // A page starts streaming (status 200) before it finds out a node doesn't exist, so that is answered here.
    if ((section !== "nodes" && section !== "exhibit") || !slug || nodePageExists(section, slug, sub)) return;
    const missing = request.nextUrl.clone();
    missing.pathname = `/${lang}/not-found`;
    return NextResponse.rewrite(missing);
  }
  const saved = request.cookies.get(LANG_COOKIE)?.value;
  const lang = isLang(saved) ? saved : defaultLang;
  const url = request.nextUrl.clone();
  url.pathname = `/${lang}${pathname === "/" ? "" : pathname}`;
  return NextResponse.redirect(url);
}

export const config = {
  // Skip API routes, Next internals and files with an extension (favicon, images…).
  matcher: ["/((?!api|_next|.*\\..*).*)"],
};
