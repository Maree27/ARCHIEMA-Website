import Link from "next/link";
import { applicationIcons, ArrowRight, FeatureIcon } from "@/components/site/Icons";
import { LineCards } from "@/components/site/LineCards";
import { SectionTitle } from "@/components/site/PageHero";
import { ProductCard } from "@/components/site/ProductCard";
import { Tricolore } from "@/components/site/Logo";
import { SceneVisual } from "@/components/site/SceneVisual";
import { loadLocale } from "@/lib/page";
import { getClients, getFeaturedProducts } from "@/lib/queries";
import { fileUrl } from "@/lib/utils";

const pillarIcons = ["shield", "support", "layers", "leaf"];
const featureIcons = ["tiles", "repair", "facade", "drop"];
const featurePhotos = ["/images/tiling-wall.jpg", "/images/concrete-repair.jpg", undefined, undefined];

export default async function HomePage({ params }: PageProps<"/[lang]">) {
  const { locale, dict } = await loadLocale(params);
  const [featured, clients] = await Promise.all([getFeaturedProducts(3), getClients(true)]);
  const h = dict.home;

  return (
    <>
      {/* Hero */}
      <section className="relative overflow-hidden bg-ink text-white">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/images/notched-trowel.jpg" alt="" className="absolute inset-0 h-full w-full object-cover opacity-40" />
        <div className="absolute inset-0 bg-gradient-to-r from-ink via-ink/90 to-forest/60" />
        <div className="relative container-x grid items-center gap-12 py-20 md:py-28 lg:grid-cols-[1.15fr_1fr]">
          <div>
            <div className="eyebrow mb-5 inline-flex items-center gap-3 rounded-full bg-white/10 px-4 py-2 text-white/85">
              <Tricolore className="h-1 w-8" />
              {h.heroEyebrow}
            </div>
            <h1 className="text-4xl leading-[1.05] font-extrabold sm:text-5xl lg:text-6xl">{h.heroTitle}</h1>
            <p className="mt-6 max-w-xl text-lg leading-relaxed text-white/75">{h.heroText}</p>
            <div className="mt-9 flex flex-wrap gap-3">
              <Link href={`/${locale}/products`} className="btn btn-primary">
                {dict.common.discover} <ArrowRight />
              </Link>
              <Link href={`/${locale}/contact`} className="btn btn-ghost">
                {dict.common.requestQuote}
              </Link>
            </div>
          </div>
          <div className="relative mx-auto hidden h-[440px] w-full max-w-md sm:block">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/images/extraflex.jpg" alt="EXTRAFLEX C2TE S1" className="absolute top-0 left-0 h-80 w-72 rounded-3xl object-cover shadow-2xl ring-1 ring-white/10" />
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/images/extra-fuga.jpg" alt="EXTRA FUGA CG2 WA" className="absolute right-0 bottom-0 h-72 w-56 rounded-3xl object-cover shadow-2xl ring-4 ring-ink" />
          </div>
        </div>
      </section>

      {/* Pillars */}
      <section className="relative z-10 -mt-10">
        <div className="container-x">
          <h2 className="sr-only">{h.pillarsTitle}</h2>
          <div className="grid gap-4 rounded-3xl bg-white p-4 shadow-xl ring-1 ring-black/5 sm:grid-cols-2 lg:grid-cols-4">
            {h.pillars.map((p, i) => (
              <div key={p.title} className="rounded-2xl p-5">
                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-archiema-light text-archiema">
                  <FeatureIcon name={pillarIcons[i]} />
                </div>
                <h3 className="mt-4 font-bold">{p.title}</h3>
                <p className="mt-1.5 text-sm leading-relaxed text-muted">{p.text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Product lines */}
      <section className="py-24">
        <div className="container-x">
          <SectionTitle eyebrow={dict.nav.products} title={h.linesTitle} text={h.linesText} />
          <div className="mt-12">
            <LineCards locale={locale} dict={dict} />
          </div>
        </div>
      </section>

      {/* Technology */}
      <section className="bg-concrete py-24">
        <div className="container-x">
          <SectionTitle title={h.featuresTitle} center />
          <div className="mt-16 space-y-16 md:space-y-24">
            {h.features.map((f, i) => (
              <div key={f.title} className="grid items-center gap-10 md:grid-cols-2 md:gap-16">
                <SceneVisual icon={featureIcons[i]} src={featurePhotos[i]} tone={i >= 2 ? "lys" : "archiema"} className={`aspect-[4/3] ${i % 2 ? "md:order-2" : ""}`} />
                <div>
                  <div className={`eyebrow ${i >= 2 ? "text-lys" : "text-archiema"}`}>{i >= 2 ? "LYS" : "ARCHIEMA"}</div>
                  <h3 className="mt-3 text-2xl font-extrabold md:text-3xl">{f.title}</h3>
                  <p className="mt-4 text-lg leading-relaxed text-muted">{f.text}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Applications */}
      <section className="py-24">
        <div className="container-x">
          <div className="flex flex-wrap items-end justify-between gap-6">
            <SectionTitle eyebrow={dict.nav.applications} title={h.applicationsTitle} text={h.applicationsText} />
            <Link href={`/${locale}/applications`} className="inline-flex items-center gap-2 font-semibold text-archiema">
              {h.seeAllApplications} <ArrowRight />
            </Link>
          </div>
          <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {dict.applications.items.map((a, i) => (
              <div key={a.title} className="group rounded-2xl border border-black/5 bg-stone p-7 transition hover:bg-ink hover:text-white">
                <FeatureIcon name={applicationIcons[i]} className="h-8 w-8 text-archiema" />
                <h3 className="mt-5 text-lg font-bold">{a.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-muted group-hover:text-white/70">{a.text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Featured products */}
      {featured.length > 0 && (
        <section className="bg-stone py-24">
          <div className="container-x">
            <div className="flex flex-wrap items-end justify-between gap-6">
              <SectionTitle title={h.featuredTitle} />
              <Link href={`/${locale}/products`} className="inline-flex items-center gap-2 font-semibold text-archiema">
                {dict.common.viewAll} <ArrowRight />
              </Link>
            </div>
            <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {featured.map((p) => (
                <ProductCard key={p.id} product={p} locale={locale} cta={dict.common.seeDetails} />
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Difference */}
      <section className="py-24">
        <div className="container-x grid items-center gap-12 lg:grid-cols-2">
          <div>
            <SectionTitle title={h.differenceTitle} />
            <p className="mt-6 text-lg leading-relaxed text-muted">{h.differenceText}</p>
            <Link href={`/${locale}/company`} className="btn btn-dark mt-8">
              {dict.nav.company} <ArrowRight />
            </Link>
          </div>
          <div className="grid grid-cols-2 gap-4">
            {h.stats.map((s, i) => (
              <div key={s.label} className={`rounded-3xl p-8 ${i === 0 ? "bg-archiema text-white" : i === 3 ? "bg-lys text-white" : "bg-stone"}`}>
                <div className="font-[family-name:var(--font-display)] text-4xl font-extrabold md:text-5xl">{s.value}</div>
                <div className={`mt-2 text-sm font-medium ${i === 0 || i === 3 ? "text-white/80" : "text-muted"}`}>{s.label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Clients */}
      {clients.length > 0 && (
        <section className="border-y border-black/5 py-20">
          <div className="container-x">
            <div className="flex flex-wrap items-end justify-between gap-6">
              <SectionTitle title={h.clientsTitle} />
              <Link href={`/${locale}/clients`} className="inline-flex items-center gap-2 font-semibold text-archiema">
                {h.seeAllClients} <ArrowRight />
              </Link>
            </div>
            <div className="mt-12 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6">
              {clients.slice(0, 12).map((c) => (
                <div key={c.id} className="flex h-24 items-center justify-center rounded-2xl bg-stone p-5 grayscale transition hover:grayscale-0">
                  {c.logoKey ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={fileUrl(c.logoKey)!} alt={c.name} className="max-h-full max-w-full object-contain" />
                  ) : (
                    <span className="text-center text-sm font-bold text-muted">{c.name}</span>
                  )}
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* CTA */}
      <section className="py-24">
        <div className="container-x">
          <div className="bg-tiles flex flex-col items-start justify-between gap-8 rounded-3xl p-10 text-white md:flex-row md:items-center md:p-16">
            <div className="max-w-xl">
              <h2 className="text-3xl font-extrabold md:text-4xl">{h.ctaTitle}</h2>
              <p className="mt-4 text-lg text-white/70">{h.ctaText}</p>
            </div>
            <Link href={`/${locale}/contact`} className="btn btn-primary shrink-0">
              {dict.common.requestQuote} <ArrowRight />
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
