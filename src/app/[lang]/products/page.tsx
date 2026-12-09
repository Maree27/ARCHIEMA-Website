import type { Metadata } from "next";
import { PageHero } from "@/components/site/PageHero";
import { ProductCard } from "@/components/site/ProductCard";
import { pick } from "@/lib/i18n";
import { loadLocale } from "@/lib/page";
import { getCatalog } from "@/lib/queries";

export async function generateMetadata({ params }: PageProps<"/[lang]/products">): Promise<Metadata> {
  const { dict } = await loadLocale(params);
  return { title: dict.products.title, description: dict.products.intro };
}

export default async function ProductsPage({ params }: PageProps<"/[lang]/products">) {
  const { locale, dict } = await loadLocale(params);
  const catalog = await getCatalog();
  const lines = [
    { key: "archiema" as const, name: "ARCHIEMA", accent: "text-archiema", bar: "bg-archiema" },
    { key: "lys" as const, name: "LYS", accent: "text-lys", bar: "bg-lys" },
  ];

  return (
    <>
      <PageHero eyebrow="ARCHIEMA · LYS" title={dict.products.title} intro={dict.products.intro} />

      {/* Family navigation */}
      <div className="sticky top-[72px] z-30 border-b border-black/5 bg-white/95 backdrop-blur">
        <div className="container-x flex gap-2 overflow-x-auto py-3 text-sm">
          {lines.map((l) => (
            <a key={l.key} href={`#${l.key}`} className={`shrink-0 rounded-full px-4 py-2 font-bold tracking-wider ${l.accent} bg-stone hover:bg-sand`}>
              {l.name}
            </a>
          ))}
          <span className="mx-1 w-px shrink-0 bg-black/10" />
          {catalog.map((c) => (
            <a key={c.id} href={`#${c.slug}`} className="shrink-0 rounded-full px-4 py-2 font-medium text-ink/70 hover:bg-stone">
              {pick(c.translations, locale)?.name ?? c.slug}
            </a>
          ))}
        </div>
      </div>

      {lines.map((l, li) => (
        <section key={l.key} id={l.key} className={`scroll-mt-32 py-20 ${li % 2 ? "bg-stone" : ""}`}>
          <div className="container-x">
            <div className="flex items-center gap-4">
              <span className={`h-10 w-1.5 rounded-full ${l.bar}`} />
              <div>
                <div className={`eyebrow ${l.accent}`}>{dict.lines[l.key].tagline}</div>
                <h2 className="text-3xl font-extrabold tracking-wide md:text-4xl">{l.name}</h2>
              </div>
            </div>
            <p className="mt-4 max-w-2xl text-lg text-muted">{dict.lines[l.key].description}</p>

            {catalog
              .filter((c) => c.line === l.key)
              .map((c) => {
                const ct = pick(c.translations, locale);
                return (
                  <div key={c.id} id={c.slug} className="mt-14 scroll-mt-36">
                    <h3 className="text-xl font-bold">{ct?.name ?? c.slug}</h3>
                    {ct?.description && <p className="mt-1 text-muted">{ct.description}</p>}
                    {c.products.length === 0 ? (
                      <p className="mt-6 rounded-2xl border border-dashed border-black/15 p-8 text-center text-muted">{dict.products.empty}</p>
                    ) : (
                      <div className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                        {c.products.map((p) => (
                          <ProductCard key={p.id} product={p} locale={locale} cta={dict.common.seeDetails} />
                        ))}
                      </div>
                    )}
                  </div>
                );
              })}
          </div>
        </section>
      ))}
    </>
  );
}
