import type { Metadata } from "next";
import Link from "next/link";
import { Download, FileIcon } from "@/components/site/Icons";
import { PageHero } from "@/components/site/PageHero";
import { ProductVisual } from "@/components/site/ProductVisual";
import type { Document } from "@/lib/db/schema";
import { isLocale, localeNames, pick, type Dictionary, type Locale } from "@/lib/i18n";
import { loadLocale } from "@/lib/page";
import { getDownloads } from "@/lib/queries";
import { fileUrl, formatBytes } from "@/lib/utils";

export async function generateMetadata({ params }: PageProps<"/[lang]/downloads">): Promise<Metadata> {
  const { dict } = await loadLocale(params);
  return { title: dict.downloads.title, description: dict.downloads.intro };
}

function DocRow({ d, locale, dict }: { d: Document; locale: Locale; dict: Dictionary }) {
  return (
    <a href={fileUrl(d.fileKey)!} target="_blank" rel="noopener" className="group flex items-center gap-4 rounded-xl bg-white p-4 ring-1 ring-black/5 transition hover:shadow-md">
      <FileIcon className="h-6 w-6 shrink-0 text-archiema" />
      <span className="min-w-0 flex-1">
        <span className="block truncate text-sm font-semibold">{pick(d.title, locale) || dict.downloads.types[d.type]}</span>
        <span className="block text-xs text-muted">
          {dict.downloads.types[d.type]} · {dict.downloads.fileLanguage}: {isLocale(d.language) ? localeNames[d.language] : d.language.toUpperCase()} · {formatBytes(d.fileSize)}
        </span>
      </span>
      <Download className="h-4 w-4 text-muted group-hover:text-ink" />
    </a>
  );
}

export default async function DownloadsPage({ params }: PageProps<"/[lang]/downloads">) {
  const { locale, dict } = await loadLocale(params);
  const { general, byProduct } = await getDownloads();
  const empty = general.length === 0 && byProduct.length === 0;

  return (
    <>
      <PageHero title={dict.downloads.title} intro={dict.downloads.intro} />
      <section className="py-20">
        <div className="container-x">
          {empty ? (
            <p className="text-center text-muted">{dict.downloads.empty}</p>
          ) : (
            <div className="grid gap-12 lg:grid-cols-[260px_1fr]">
              <nav className="hidden lg:block">
                <ul className="sticky top-28 space-y-1 text-sm">
                  {general.length > 0 && (
                    <li><a href="#general" className="block rounded-lg px-3 py-2 font-semibold hover:bg-stone">{dict.downloads.general}</a></li>
                  )}
                  {byProduct.map(({ product }) => (
                    <li key={product.id}>
                      <a href={`#p-${product.slug}`} className="block rounded-lg px-3 py-2 text-ink/70 hover:bg-stone">
                        {pick(product.translations, locale)?.name ?? product.slug}
                      </a>
                    </li>
                  ))}
                </ul>
              </nav>
              <div className="space-y-8">
                {general.length > 0 && (
                  <div id="general" className="scroll-mt-28 rounded-3xl bg-stone p-6 md:p-8">
                    <h2 className="text-xl font-extrabold">{dict.downloads.general}</h2>
                    <div className="mt-5 grid gap-3 md:grid-cols-2">
                      {general.map((d) => <DocRow key={d.id} d={d} locale={locale} dict={dict} />)}
                    </div>
                  </div>
                )}
                {byProduct.map(({ product, documents }) => {
                  const name = pick(product.translations, locale)?.name ?? product.slug;
                  return (
                    <div key={product.id} id={`p-${product.slug}`} className="scroll-mt-28 rounded-3xl bg-stone p-6 md:p-8">
                      <div className="flex items-center gap-5">
                        <div className="h-20 w-20 shrink-0 rounded-2xl bg-white p-2">
                          {product.image ? (
                            // eslint-disable-next-line @next/next/no-img-element
                            <img src={fileUrl(product.image)!} alt="" className="h-full w-full object-contain" />
                          ) : (
                            <ProductVisual line={product.line} name={name} code={product.code} className="h-full w-full" />
                          )}
                        </div>
                        <div>
                          <div className={`eyebrow ${product.line === "lys" ? "text-lys" : "text-archiema"}`}>{product.line === "lys" ? "LYS" : "ARCHIEMA"}</div>
                          <h2 className="text-xl font-extrabold">{name}</h2>
                          <Link href={`/${locale}/products/${product.slug}`} className="text-sm font-semibold text-muted hover:text-ink">
                            {dict.downloads.productPage} →
                          </Link>
                        </div>
                      </div>
                      <div className="mt-5 grid gap-3 md:grid-cols-2">
                        {documents.map((d) => <DocRow key={d.id} d={d} locale={locale} dict={dict} />)}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      </section>
    </>
  );
}
