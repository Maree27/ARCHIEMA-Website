import { asc } from "drizzle-orm";
import Link from "next/link";
import { ProductVisual } from "@/components/site/ProductVisual";
import { db } from "@/lib/db";
import { categories, products } from "@/lib/db/schema";
import { defaultLocale, locales, pick } from "@/lib/i18n/config";
import { fileUrl } from "@/lib/utils";
import { PageHeader } from "../PageHeader";

export default async function AdminProducts() {
  const [rows, cats] = await Promise.all([
    db.select().from(products).orderBy(asc(products.line), asc(products.sortOrder), asc(products.id)),
    db.select().from(categories),
  ]);
  const catName = (id: number | null) => {
    const c = cats.find((x) => x.id === id);
    return c ? pick(c.translations, defaultLocale)?.name : "—";
  };
  return (
    <>
      <PageHeader title="Products" text="Add, edit and publish products of both lines." action={{ href: "/admin/products/new", label: "+ New product" }} />
      <div className="overflow-x-auto rounded-xl bg-white ring-1 ring-zinc-200">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-zinc-200 text-xs uppercase text-zinc-500">
            <tr>
              <th className="p-3"></th>
              <th className="p-3">Name</th>
              <th className="p-3">Line</th>
              <th className="p-3">Family</th>
              <th className="p-3">Languages</th>
              <th className="p-3">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-zinc-100">
            {rows.map((p) => {
              const name = pick(p.translations, defaultLocale)?.name ?? p.slug;
              return (
                <tr key={p.id} className="hover:bg-zinc-50">
                  <td className="w-16 p-2">
                    <div className="h-12 w-12 rounded-lg bg-zinc-50 p-1">
                      {p.image ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img src={fileUrl(p.image)!} alt="" className="h-full w-full object-contain" />
                      ) : (
                        <ProductVisual line={p.line} name={name} code={p.code} className="h-full w-full" />
                      )}
                    </div>
                  </td>
                  <td className="p-3">
                    <Link href={`/admin/products/${p.id}`} className="font-semibold hover:underline">{name}</Link>
                    <div className="text-xs text-zinc-500">{p.code}</div>
                  </td>
                  <td className="p-3">
                    <span className={`rounded px-2 py-0.5 text-xs font-bold text-white ${p.line === "lys" ? "bg-lys" : "bg-archiema"}`}>{p.line.toUpperCase()}</span>
                  </td>
                  <td className="p-3 text-zinc-600">{catName(p.categoryId)}</td>
                  <td className="p-3 text-xs uppercase text-zinc-500">{locales.filter((l) => p.translations[l]?.name).join(" ")}</td>
                  <td className="p-3 text-xs">
                    {p.published ? <span className="text-green-700">Published</span> : <span className="text-zinc-400">Hidden</span>}
                    {p.featured && <span className="ml-2 text-archiema">★ Featured</span>}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
        {rows.length === 0 && <p className="p-6 text-center text-sm text-zinc-500">No products yet.</p>}
      </div>
    </>
  );
}
