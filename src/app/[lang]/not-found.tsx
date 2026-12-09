import Link from "next/link";
import { lang } from "next/root-params";
import { defaultLocale, getDictionary, isLocale } from "@/lib/i18n";

export default async function NotFound() {
  const value = await lang();
  const locale = isLocale(value) ? value : defaultLocale;
  const dict = await getDictionary(locale);
  return (
    <section className="bg-tiles text-white">
      <div className="container-x py-32 text-center">
        <div className="font-[family-name:var(--font-display)] text-8xl font-extrabold text-archiema">404</div>
        <h1 className="mt-4 text-3xl font-extrabold">{dict.notFound.title}</h1>
        <p className="mt-3 text-white/70">{dict.notFound.text}</p>
        <Link href={`/${locale}`} className="btn btn-primary mt-8">{dict.notFound.back}</Link>
      </div>
    </section>
  );
}
