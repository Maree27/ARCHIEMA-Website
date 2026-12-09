import type { Metadata } from "next";
import { PageHero } from "@/components/site/PageHero";
import { loadLocale } from "@/lib/page";
import { getClients } from "@/lib/queries";
import { fileUrl } from "@/lib/utils";

export async function generateMetadata({ params }: PageProps<"/[lang]/clients">): Promise<Metadata> {
  const { dict } = await loadLocale(params);
  return { title: dict.nav.clients, description: dict.clients.intro };
}

export default async function ClientsPage({ params }: PageProps<"/[lang]/clients">) {
  const { dict } = await loadLocale(params);
  const clients = await getClients();
  return (
    <>
      <PageHero title={dict.clients.title} intro={dict.clients.intro} />
      <section className="py-24">
        <div className="container-x">
          {clients.length === 0 ? (
            <p className="text-center text-muted">{dict.clients.empty}</p>
          ) : (
            <div className="grid grid-cols-2 gap-5 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
              {clients.map((c) => {
                const inner = c.logoKey ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={fileUrl(c.logoKey)!} alt={c.name} className="max-h-full max-w-full object-contain" />
                ) : (
                  <span className="text-center font-bold text-muted">{c.name}</span>
                );
                const cls =
                  "flex h-32 items-center justify-center rounded-2xl border border-black/5 bg-white p-6 grayscale transition hover:grayscale-0 hover:shadow-lg";
                return c.website ? (
                  <a key={c.id} href={c.website} target="_blank" rel="noopener noreferrer" className={cls} title={c.name}>
                    {inner}
                  </a>
                ) : (
                  <div key={c.id} className={cls} title={c.name}>
                    {inner}
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </section>
    </>
  );
}
