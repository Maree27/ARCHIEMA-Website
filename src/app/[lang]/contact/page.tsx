import type { Metadata } from "next";
import { ContactForm } from "@/components/site/ContactForm";
import { PageHero } from "@/components/site/PageHero";
import { loadLocale } from "@/lib/page";
import { site } from "@/lib/site";

export async function generateMetadata({ params }: PageProps<"/[lang]/contact">): Promise<Metadata> {
  const { dict } = await loadLocale(params);
  return { title: dict.contact.title, description: dict.contact.intro };
}

export default async function ContactPage({ params, searchParams }: PageProps<"/[lang]/contact">) {
  const { locale, dict } = await loadLocale(params);
  const sp = await searchParams;
  const product = typeof sp.product === "string" ? sp.product.slice(0, 120) : undefined;
  const c = dict.contact;
  return (
    <>
      <PageHero title={c.title} intro={c.intro} />
      <section className="py-20">
        <div className="container-x grid gap-12 lg:grid-cols-[1.5fr_1fr]">
          <div className="rounded-3xl bg-white p-6 ring-1 ring-black/5 md:p-10">
            <ContactForm dict={c} locale={locale} product={product} />
          </div>
          <aside className="space-y-4">
            {[
              { label: c.addressLabel, value: site.address.join("\n") },
              { label: c.phoneLabel, value: site.phone, href: `tel:${site.phone.replace(/\s/g, "")}` },
              { label: c.emailLabel, value: site.email, href: `mailto:${site.email}` },
              { label: c.hoursLabel, value: c.hours },
            ].map((row) => (
              <div key={row.label} className="rounded-2xl bg-stone p-6">
                <div className="eyebrow text-archiema">{row.label}</div>
                {row.href ? (
                  <a href={row.href} className="mt-2 block font-semibold hover:underline">{row.value}</a>
                ) : (
                  <p className="mt-2 font-semibold whitespace-pre-line">{row.value}</p>
                )}
              </div>
            ))}
          </aside>
        </div>
      </section>
    </>
  );
}
