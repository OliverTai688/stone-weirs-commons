// Lets node:test load the app's TypeScript directly: "@/" alias, extensionless imports,
// TSX via the installed TypeScript, and small stand-ins for framework-only modules.
import { existsSync, readFileSync } from "node:fs";
import { registerHooks } from "node:module";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import ts from "typescript";

const root = path.resolve(import.meta.dirname, "..");
const stubs = {
  "server-only": "export {};",
  "next/headers": "export const cookies = async () => globalThis.__request.cookies; export const headers = async () => globalThis.__request.headers;",
  "next/navigation": "export const notFound = () => { throw new Error('NOT_FOUND'); }; export const usePathname = () => '/'; export const useRouter = () => ({}); export const useSearchParams = () => new URLSearchParams();",
  "next/link": "export default function Link() { return null; }",
  "next/root-params": "export const lang = async () => 'zh';",
};

registerHooks({
  resolve(specifier, context, next) {
    if (specifier === "next/server") return next("next/server.js", context);
    if (specifier in stubs) return { url: `stub:${specifier}`, shortCircuit: true };
    const base = specifier.startsWith("@/")
      ? path.join(root, "src", specifier.slice(2))
      : specifier.startsWith(".") && context.parentURL?.startsWith("file:")
        ? path.resolve(path.dirname(fileURLToPath(context.parentURL)), specifier.replace(/\?.*$/, ""))
        : null;
    if (base && !base.includes("node_modules")) {
      const hit = [base, `${base}.ts`, `${base}.tsx`].find((f) => /\.tsx?$/.test(f) && existsSync(f));
      // "?i=2" on a test's import carries on to everything it loads: a fresh copy, like another server.
      const copy = specifier.match(/\?.*$/)?.[0] ?? (context.parentURL?.startsWith("file:") ? new URL(context.parentURL).search : "");
      if (hit) return { url: pathToFileURL(hit).href + copy, shortCircuit: true };
    }
    return next(specifier, context);
  },
  load(url, context, next) {
    if (url.startsWith("stub:")) return { format: "module", source: stubs[url.slice(5)], shortCircuit: true };
    if (/^file:.*\.tsx?(\?.*)?$/.test(url) && !url.includes("node_modules")) {
      const { outputText } = ts.transpileModule(readFileSync(fileURLToPath(url), "utf8"), {
        compilerOptions: { module: ts.ModuleKind.ESNext, target: ts.ScriptTarget.ES2022, jsx: ts.JsxEmit.ReactJSX },
      });
      return { format: "module", source: outputText, shortCircuit: true };
    }
    return next(url, context);
  },
});
