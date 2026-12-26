import { Suspense } from "react";
import { Mail, MailCheck, MailX } from "lucide-react";
import { SayMailOnce } from "@/components/auth/JoinedNote";
import { Link } from "@/i18n/client";
import { getDict } from "@/i18n/server";

export async function generateMetadata() {
  const { t } = await getDict();
  return { title: t.welcome.eyebrow, robots: { index: false } };
}

/**
 * Landing page after signing up. The site's own form adds `?mail=` with what happened to the welcome email;
 * the FormHug form redirects here without it.
 */
export default async function WelcomePage({ searchParams }: PageProps<"/[lang]/welcome">) {
  const { t } = await getDict();
  const w = t.welcome;
  return (
    <div>
      <section className="bg-ink py-14 text-white">
        <div className="container-page max-w-4xl">
          <p className="eyebrow !text-reef">{w.eyebrow}</p>
          <h1 className="mt-2 text-3xl font-bold md:text-4xl">{w.title}</h1>
          <p className="mt-3 max-w-2xl text-white/85">{w.sub}</p>
          <Suspense fallback={<p className="mt-4 min-h-5" />}>
            <MailNote searchParams={searchParams} />
          </Suspense>
        </div>
      </section>

      <section className="container-page max-w-4xl py-10">
        <h2 className="text-xl font-bold">{w.startTitle}</h2>
        <ol className="mt-5 grid gap-4 md:grid-cols-3">
          {w.steps.map(([title, body, href, cta], i) => (
            <li key={href} className="card flex flex-col">
              <span className="flex h-8 w-8 items-center justify-center rounded-full bg-coral text-sm font-bold text-white">{i + 1}</span>
              <h3 className="mt-3 font-bold">{title}</h3>
              <p className="mt-1 flex-1 text-sm leading-relaxed text-slate-600">{body}</p>
              <Link href={href} className="mt-4 text-sm font-semibold text-tide hover:underline">{cta}</Link>
            </li>
          ))}
        </ol>

        <h2 className="mt-12 text-xl font-bold">{w.nextTitle}</h2>
        <ol className="mt-4 space-y-3 border-l-2 border-reef pl-5">
          {w.next.map(([when, what]) => (
            <li key={when}>
              <p className="text-sm font-bold text-navy">{when}</p>
              <p className="text-sm text-slate-600">{what}</p>
            </li>
          ))}
        </ol>

        <div className="mt-12 rounded-2xl bg-sand p-5">
          <h2 className="font-bold">{w.keyTitle}</h2>
          <p className="mt-1 text-sm text-slate-600">{w.keyBody}</p>
          <Link href="/settings/ai" className="btn-outline mt-3 !py-2">{w.keyCta}</Link>
        </div>

        <p className="mt-8 text-sm text-slate-500">{w.contact}</p>
      </section>
    </div>
  );
}

async function MailNote({ searchParams }: Pick<PageProps<"/[lang]/welcome">, "searchParams">) {
  const [{ mail }, { t }] = await Promise.all([searchParams, getDict()]);
  const notes = t.welcome.mail;
  const key = typeof mail === "string" && Object.hasOwn(notes, mail) ? (mail as keyof typeof notes) : "unknown";
  const Icon = key === "sent" ? MailCheck : key === "unknown" ? Mail : MailX;
  return (
    <p className="mt-4 flex max-w-2xl items-start gap-2 text-sm text-white/85">
      <Icon aria-hidden className={`mt-0.5 h-4 w-4 shrink-0 ${key === "sent" ? "text-reef" : key === "unknown" ? "text-white/60" : "text-coral"}`} />
      {notes[key]}
      <SayMailOnce />
    </p>
  );
}
