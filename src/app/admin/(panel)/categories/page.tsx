import { asc, count } from "drizzle-orm";
import Link from "next/link";
import { db } from "@/lib/db";
import { categories, products } from "@/lib/db/schema";
import { defaultLocale, pick } from "@/lib/i18n/config";
import { PageHeader } from "../PageHeader";

export default async function AdminCategories() {
  const [cats, counts] = await Promise.all([
    db.select().from(categories).orderBy(asc(categories.line), asc(categories.sortOrder)),
    db.select({ id: products.categoryId, n: count() }).from(products).groupBy(products.categoryId),
  ]);
  return (
    <>
      <PageHeader title="Product families" text="Families group products on the Products page (e.g. Tile adhesives, Repair mortars)." action={{ href: "/admin/categories/new", label: "+ New family" }} />
      <div className="grid gap-6 lg:grid-cols-2">
        {(["archiema", "lys"] as const).map((line) => (
          <div key={line} className="rounded-xl bg-white ring-1 ring-zinc-200">
            <h2 className={`rounded-t-xl px-5 py-3 text-sm font-bold tracking-wider text-white ${line === "lys" ? "bg-lys" : "bg-archiema"}`}>{line.toUpperCase()}</h2>
            <ul className="divide-y divide-zinc-100">
              {cats.filter((c) => c.line === line).map((c) => (
                <li key={c.id} className="flex items-center justify-between px-5 py-3 text-sm">
                  <Link href={`/admin/categories/${c.id}`} className="font-semibold hover:underline">{pick(c.translations, defaultLocale)?.name ?? c.slug}</Link>
                  <span className="text-zinc-500">{counts.find((x) => x.id === c.id)?.n ?? 0} products</span>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </>
  );
}
