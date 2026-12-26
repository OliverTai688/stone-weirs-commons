import { nodes } from "@/data/nodes";

/**
 * Which addresses this site has, without the language prefix. Kept next to the routing so that links people
 * follow or shorten end on a page.
 */
const PAGES = ["/", "/apconf", "/ask", "/governance", "/settings/ai", "/tools/interview", "/welcome"];

/** `/nodes/<slug>` and everything under it. TODO(supabase): use the published node list once nodes live in the database. */
export function nodePageExists(section: string, slug: string, sub?: string): boolean {
  const node = nodes.find((n) => n.slug === slug);
  if (!node) return false;
  return node.status === "active" || (section === "nodes" && !sub);
}

export function pageExists(pathname: string): boolean {
  const path = pathname.replace(/^\/(en|zh)(?=\/|$)/, "").replace(/\/$/, "") || "/";
  if (PAGES.includes(path)) return true;
  const [, section, slug, sub, ...more] = path.split("/");
  if (more.length || !slug) return false;
  if (section === "exhibit") return !sub && nodePageExists(section, slug);
  return section === "nodes" && (!sub || sub === "guide" || sub === "graph") && nodePageExists(section, slug, sub);
}

/** Someone who cuts an address short (`/zh/nodes`) gets the page that part of the site starts with. */
export function sectionStart(section: string): string | undefined {
  if (section === "nodes" || section === "exhibit") {
    const active = nodes.filter((n) => n.status === "active");
    return active.length === 1 ? `/${section}/${active[0].slug}` : "/";
  }
  return { tools: "/tools/interview", settings: "/settings/ai" }[section];
}
