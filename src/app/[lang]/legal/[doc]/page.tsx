import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { PageHero } from "@/components/site/PageHero";
import { loadLocale } from "@/lib/page";
import { site } from "@/lib/site";

const docs = ["notice", "privacy", "cookies"] as const;
type Doc = (typeof docs)[number];
const isDoc = (d: string): d is Doc => (docs as readonly string[]).includes(d);

export async function generateMetadata({ params }: PageProps<"/[lang]/legal/[doc]">): Promise<Metadata> {
  const { dict } = await loadLocale(params);
  const { doc } = await params;
  return { title: isDoc(doc) ? dict.legal[doc] : undefined, robots: { index: false } };
}

export default async function LegalPage({ params }: PageProps<"/[lang]/legal/[doc]">) {
  const { dict } = await loadLocale(params);
  const { doc } = await params;
  if (!isDoc(doc)) notFound();
  return (
    <>
      <PageHero title={dict.legal[doc]} />
      <section className="py-20">
        <div className="container-x max-w-3xl">
          <div className="rounded-2xl border border-amber-300 bg-amber-50 p-6 text-amber-900">{dict.legal.placeholder}</div>
          <div className="mt-10 space-y-2 text-muted">
            {site.address.map((l) => (
              <p key={l}>{l}</p>
            ))}
            <p>{site.email}</p>
          </div>
        </div>
      </section>
    </>
  );
}
