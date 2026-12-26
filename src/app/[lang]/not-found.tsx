import { Link } from "@/i18n/client";
import { getDict } from "@/i18n/server";

export async function generateMetadata() {
  const { t } = await getDict();
  return { title: t.notFound.title };
}

export default async function NotFound() {
  const { t } = await getDict();
  const n = t.notFound;
  return (
    <section data-fill className="flex flex-1 flex-col justify-center bg-ink text-white">
      <div className="container-page flex min-h-[60svh] max-w-4xl flex-col items-start justify-center py-14">
        <p className="eyebrow !text-reef">404</p>
        <h1 className="mt-2 text-3xl font-bold md:text-4xl">{n.title}</h1>
        <p className="mt-3 text-white/85">{n.sub}</p>
        <Link href="/" className="btn-primary mt-8">{n.home}</Link>
      </div>
    </section>
  );
}
