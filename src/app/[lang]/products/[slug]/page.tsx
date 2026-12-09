import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowRight, Check, Download, FileIcon } from "@/components/site/Icons";
import { ProductCard } from "@/components/site/ProductCard";
import { ProductVisual } from "@/components/site/ProductVisual";
import { localeNames, pick, isLocale } from "@/lib/i18n";
import { loadLocale } from "@/lib/page";
import { getProductPage } from "@/lib/queries";
import { fileUrl, formatBytes } from "@/lib/utils";

export async function generateMetadata({ params }: PageProps<"/[lang]/products/[slug]">): Promise<Metadata> {
  const { locale } = await loadLocale(params);
  const { slug } = await params;
  const data = await getProductPage(slug);
  const t = data ? pick(data.product.translations, locale) : undefined;
  return { title: t?.name ?? slug, description: t?.summary };
}

export default async function ProductPage({ params }: PageProps<"/[lang]/products/[slug]">) {
  const { locale, dict } = await loadLocale(params);
  const { slug } = await params;
  const data = await getProductPage(slug);
  if (!data) notFound();
  const { product, category, documents, related } = data;
  const t = pick(product.translations, locale);
  const name = t?.name ?? product.slug;
  const isLys = product.line === "lys";
  const accent = isLys ? "text-lys" : "text-archiema";
  const btn = isLys ? "bg-lys hover:bg-lys-dark" : "bg-archiema hover:bg-archiema-dark";
  const img = fileUrl(product.image);

  return (
    <>
      <section className="bg-concrete">
        <div className="container-x py-6 text-sm text-muted">
          <Link href={`/${locale}/products`} className="hover:text-ink">{dict.nav.products}</Link>
          <span className="mx-2">/</span>
          <Link href={`/${locale}/products#${product.line}`} className="hover:text-ink">{isLys ? "LYS" : "ARCHIEMA"}</Link>
          {category && (
            <>
              <span className="mx-2">/</span>
              <Link href={`/${locale}/products#${category.slug}`} className="hover:text-ink">{pick(category.translations, locale)?.name}</Link>
            </>
          )}
        </div>
        <div className="container-x grid items-center gap-12 pb-20 pt-6 lg:grid-cols-2">
          <div className={`flex aspect-square items-center justify-center overflow-hidden rounded-3xl bg-white shadow-sm ring-1 ring-black/5 ${img ? "" : "p-10"}`}>
            {img ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={img} alt={name} className="h-full w-full object-cover" />
            ) : (
              <ProductVisual line={product.line} name={name} code={product.code} className="h-full w-full" />
            )}
          </div>
          <div>
            <div className={`eyebrow ${accent}`}>
              {isLys ? "LYS" : "ARCHIEMA"}
              {category && <span className="text-muted"> · {pick(category.translations, locale)?.name}</span>}
            </div>
            <h1 className="mt-3 text-4xl font-extrabold leading-tight md:text-5xl">{name}</h1>
            {product.code && <div className="mt-3 inline-flex rounded-full bg-white px-3 py-1 font-mono text-sm ring-1 ring-black/10">{product.code}</div>}
            {t?.summary && <p className="mt-6 text-lg leading-relaxed text-muted">{t.summary}</p>}
            {t?.features && t.features.length > 0 && (
              <ul className="mt-6 space-y-2.5">
                {t.features.slice(0, 4).map((f) => (
                  <li key={f} className="flex gap-3">
                    <span className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full text-white ${isLys ? "bg-lys" : "bg-archiema"}`}>
                      <Check className="h-3 w-3" />
                    </span>
                    {f}
                  </li>
                ))}
              </ul>
            )}
            <div className="mt-8 flex flex-wrap gap-3">
              <Link href={`/${locale}/contact?product=${encodeURIComponent(name)}`} className={`btn text-white ${btn}`}>
                {dict.common.requestQuote} <ArrowRight />
              </Link>
              {documents[0] && (
                <a href={fileUrl(documents[0].fileKey)!} target="_blank" rel="noopener" className="btn border border-black/15 bg-white hover:bg-stone">
                  <Download /> {dict.downloads.types[documents[0].type]}
                </a>
              )}
            </div>
          </div>
        </div>
      </section>

      <section className="py-20">
        <div className="container-x grid gap-14 lg:grid-cols-[1.4fr_1fr]">
          <div className="space-y-14">
            {t?.description && (
              <div className="prose-text text-lg leading-relaxed text-ink/80">
                {t.description.split(/\n{2,}/).map((para, i) => (
                  <p key={i}>{para}</p>
                ))}
              </div>
            )}
            {t?.features && t.features.length > 0 && (
              <div>
                <h2 className="text-2xl font-extrabold">{dict.products.features}</h2>
                <ul className="mt-6 grid gap-3 sm:grid-cols-2">
                  {t.features.map((f) => (
                    <li key={f} className="flex gap-3 rounded-xl bg-stone p-4 text-sm">
                      <Check className={`mt-0.5 h-4 w-4 shrink-0 ${accent}`} />
                      {f}
                    </li>
                  ))}
                </ul>
              </div>
            )}
            {t?.specs && t.specs.length > 0 && (
              <div>
                <h2 className="text-2xl font-extrabold">{dict.products.specs}</h2>
                <dl className="mt-6 divide-y divide-black/5 overflow-hidden rounded-2xl ring-1 ring-black/5">
                  {t.specs.map(([label, value], i) => (
                    <div key={i} className="grid grid-cols-2 gap-4 px-5 py-3.5 text-sm odd:bg-stone">
                      <dt className="font-semibold">{label}</dt>
                      <dd className="text-muted">{value}</dd>
                    </div>
                  ))}
                </dl>
              </div>
            )}
          </div>

          <aside className="space-y-6">
            <div className="rounded-3xl bg-stone p-7">
              <h2 className="text-lg font-extrabold">{dict.products.documents}</h2>
              {documents.length === 0 ? (
                <p className="mt-4 text-sm text-muted">{dict.products.noDocuments}</p>
              ) : (
                <ul className="mt-5 space-y-3">
                  {documents.map((d) => (
                    <li key={d.id}>
                      <a href={fileUrl(d.fileKey)!} target="_blank" rel="noopener" className="group flex items-center gap-4 rounded-2xl bg-white p-4 ring-1 ring-black/5 transition hover:shadow-md">
                        <span className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${isLys ? "bg-lys-light text-lys" : "bg-archiema-light text-archiema"}`}>
                          <FileIcon />
                        </span>
                        <span className="min-w-0 flex-1">
                          <span className="block truncate text-sm font-semibold">{pick(d.title, locale) || dict.downloads.types[d.type]}</span>
                          <span className="block text-xs text-muted">
                            {dict.downloads.types[d.type]} · {isLocale(d.language) ? localeNames[d.language] : d.language.toUpperCase()} · {formatBytes(d.fileSize)}
                          </span>
                        </span>
                        <Download className="h-4 w-4 text-muted group-hover:text-ink" />
                      </a>
                    </li>
                  ))}
                </ul>
              )}
            </div>
            <div className="bg-tiles rounded-3xl p-7 text-white">
              <h2 className="text-lg font-extrabold">{dict.products.inquiryTitle}</h2>
              <p className="mt-2 text-sm text-white/70">{dict.products.inquiryText}</p>
              <Link href={`/${locale}/contact?product=${encodeURIComponent(name)}`} className="btn btn-primary mt-5 !py-2.5 text-sm">
                {dict.nav.contact} <ArrowRight />
              </Link>
            </div>
          </aside>
        </div>
      </section>

      {related.length > 0 && (
        <section className="bg-stone py-20">
          <div className="container-x">
            <h2 className="text-2xl font-extrabold md:text-3xl">{dict.products.related}</h2>
            <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {related.map((p) => (
                <ProductCard key={p.id} product={p} locale={locale} cta={dict.common.seeDetails} />
              ))}
            </div>
          </div>
        </section>
      )}
    </>
  );
}
