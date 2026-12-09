import type { Metadata } from "next";
import { FeatureIcon } from "@/components/site/Icons";
import { LineCards } from "@/components/site/LineCards";
import { PageHero } from "@/components/site/PageHero";
import { SceneVisual } from "@/components/site/SceneVisual";
import { loadLocale } from "@/lib/page";

const valueIcons = ["shield", "support", "layers", "leaf"];

export async function generateMetadata({ params }: PageProps<"/[lang]/company">): Promise<Metadata> {
  const { dict } = await loadLocale(params);
  return { title: dict.company.title, description: dict.company.intro };
}

export default async function CompanyPage({ params }: PageProps<"/[lang]/company">) {
  const { locale, dict } = await loadLocale(params);
  const c = dict.company;
  return (
    <>
      <PageHero title={c.title} intro={c.intro} />
      <section className="py-24">
        <div className="container-x grid items-start gap-14 lg:grid-cols-2">
          <div className="space-y-10">
            {c.sections.map((s) => (
              <div key={s.title}>
                <h2 className="text-2xl font-extrabold">{s.title}</h2>
                <p className="mt-3 text-lg leading-relaxed text-muted">{s.text}</p>
              </div>
            ))}
          </div>
          <div className="grid grid-cols-2 gap-4 lg:sticky lg:top-28">
            <SceneVisual icon="layers" src="/images/notched-trowel.jpg" className="col-span-2 aspect-[16/9]" />
            <SceneVisual icon="tiles" src="/images/grouting.jpg" className="aspect-square" />
            <SceneVisual icon="brush" tone="lys" className="aspect-square" />
          </div>
        </div>
      </section>
      <section className="bg-concrete py-24">
        <div className="container-x">
          <h2 className="text-3xl font-extrabold md:text-4xl">{c.valuesTitle}</h2>
          <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {c.values.map((v, i) => (
              <div key={v.title} className="rounded-2xl bg-white p-7 ring-1 ring-black/5">
                <FeatureIcon name={valueIcons[i]} className="h-8 w-8 text-archiema" />
                <h3 className="mt-4 text-lg font-bold">{v.title}</h3>
                <p className="mt-1.5 text-sm text-muted">{v.text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>
      <section className="py-24">
        <div className="container-x">
          <LineCards locale={locale} dict={dict} />
        </div>
      </section>
    </>
  );
}
