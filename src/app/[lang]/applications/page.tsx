import type { Metadata } from "next";
import Link from "next/link";
import { applicationIcons, ArrowRight, FeatureIcon } from "@/components/site/Icons";
import { PageHero } from "@/components/site/PageHero";
import { SceneVisual } from "@/components/site/SceneVisual";
import { loadLocale } from "@/lib/page";

// Which product lines fit each application (same order as dictionary items).
const photos = ["/images/tiling-floor.jpg", "/images/concrete-repair.jpg", undefined, undefined, "/images/fluid-mortar.jpg", "/images/grouting.jpg"];

const linesFor: ("archiema" | "lys")[][] = [
  ["archiema"],
  ["archiema"],
  ["lys"],
  ["archiema", "lys"],
  ["archiema", "lys"],
  ["archiema", "lys"],
];

export async function generateMetadata({ params }: PageProps<"/[lang]/applications">): Promise<Metadata> {
  const { dict } = await loadLocale(params);
  return { title: dict.applications.title, description: dict.applications.intro };
}

export default async function ApplicationsPage({ params }: PageProps<"/[lang]/applications">) {
  const { locale, dict } = await loadLocale(params);
  return (
    <>
      <PageHero title={dict.applications.title} intro={dict.applications.intro} />
      <section className="py-24">
        <div className="container-x space-y-20">
          {dict.applications.items.map((a, i) => (
            <div key={a.title} className="grid items-center gap-10 md:grid-cols-2 md:gap-16">
              <SceneVisual icon={applicationIcons[i]} src={photos[i]} tone={linesFor[i][0] === "lys" ? "lys" : i % 2 ? "lys" : "archiema"} className={`aspect-[16/10] ${i % 2 ? "md:order-2" : ""}`} />
              <div>
                <FeatureIcon name={applicationIcons[i]} className="h-9 w-9 text-archiema" />
                <h2 className="mt-4 text-3xl font-extrabold">{a.title}</h2>
                <p className="mt-4 text-lg leading-relaxed text-muted">{a.text}</p>
                <div className="mt-6">
                  <div className="eyebrow text-muted">{dict.applications.recommended}</div>
                  <div className="mt-3 flex flex-wrap gap-2">
                    {linesFor[i].map((l) => (
                      <Link
                        key={l}
                        href={`/${locale}/products#${l}`}
                        className={`inline-flex items-center gap-2 rounded-full px-4 py-2 text-sm font-bold tracking-wider text-white ${l === "lys" ? "bg-lys" : "bg-archiema"}`}
                      >
                        {l === "lys" ? "LYS" : "ARCHIEMA"} <ArrowRight className="h-3.5 w-3.5" />
                      </Link>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>
    </>
  );
}
