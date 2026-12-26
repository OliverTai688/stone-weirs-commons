import { Suspense } from "react";
import { Globe, Landmark, MessageCircle, Search } from "lucide-react";
import { JoinForm } from "@/components/auth/JoinForm";
import { getDict } from "@/i18n/server";
import { nextPage } from "@/lib/next-page";

const PERK_ICONS = [Globe, MessageCircle, Search, Landmark];

export async function generateMetadata() {
  const { t } = await getDict();
  return { title: t.nav.join };
}

export default async function JoinPage(props: PageProps<"/[lang]/join">) {
  const { t } = await getDict();
  const j = t.join;
  return (
    <div className="container-page grid max-w-5xl gap-10 py-12 md:grid-cols-2">
      <div>
        <p className="eyebrow">{j.eyebrow}</p>
        <h1 className="mt-1 text-3xl font-bold">{j.title}</h1>
        <ul className="mt-6 space-y-3 text-slate-700">
          {j.perks.map((p, i) => {
            const Icon = PERK_ICONS[i];
            return <li key={p} className="flex items-start gap-3">{Icon && <Icon aria-hidden className="mt-1 h-4 w-4 shrink-0 text-tide" />}{p}</li>;
          })}
        </ul>
        <p className="mt-6 text-sm text-slate-500">{j.note}</p>
      </div>
      <div className="card !p-6">
        <Suspense fallback={<p className="text-slate-400">{t.common.loading}</p>}>
          <JoinInner {...props} />
        </Suspense>
      </div>
    </div>
  );
}

async function JoinInner({ searchParams }: PageProps<"/[lang]/join">) {
  const sp = await searchParams;
  const next = nextPage(sp.next);
  const source = typeof sp.utm_source === "string" ? sp.utm_source : "direct";
  return <JoinForm next={next} source={source} byEmail={sp.by === "email"} />;
}
