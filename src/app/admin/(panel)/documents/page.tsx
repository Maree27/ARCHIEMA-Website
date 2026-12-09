import { asc, desc } from "drizzle-orm";
import Link from "next/link";
import { db } from "@/lib/db";
import { documents, products } from "@/lib/db/schema";
import { defaultLocale, pick } from "@/lib/i18n/config";
import { docTypeLabels } from "@/lib/labels";
import { formatBytes } from "@/lib/utils";
import { PageHeader } from "../PageHeader";

export default async function AdminDocuments() {
  const [docs, prods] = await Promise.all([
    db.select().from(documents).orderBy(asc(documents.sortOrder), desc(documents.createdAt)),
    db.select({ id: products.id, translations: products.translations, slug: products.slug }).from(products),
  ]);
  const productName = (id: number | null) => {
    if (!id) return null;
    const p = prods.find((x) => x.id === id);
    return p ? pick(p.translations, defaultLocale)?.name ?? p.slug : null;
  };
  return (
    <>
      <PageHeader
        title="Catalogues & datasheets"
        text="Upload PDF catalogues, technical and safety datasheets. They appear on the Downloads page and on the product page."
        action={{ href: "/admin/documents/new", label: "+ Upload document" }}
      />
      <div className="overflow-x-auto rounded-xl bg-white ring-1 ring-zinc-200">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-zinc-200 text-xs uppercase text-zinc-500">
            <tr>
              <th className="p-3">Title / file</th>
              <th className="p-3">Type</th>
              <th className="p-3">Product</th>
              <th className="p-3">Language</th>
              <th className="p-3">Size</th>
              <th className="p-3">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-zinc-100">
            {docs.map((d) => (
              <tr key={d.id} className="hover:bg-zinc-50">
                <td className="p-3">
                  <Link href={`/admin/documents/${d.id}`} className="font-semibold hover:underline">{pick(d.title, defaultLocale) || d.fileName}</Link>
                  <div className="text-xs text-zinc-500">{d.fileName}</div>
                </td>
                <td className="p-3">{docTypeLabels[d.type]}</td>
                <td className="p-3 text-zinc-600">{productName(d.productId) ?? <em className="text-zinc-400">General catalogue</em>}</td>
                <td className="p-3 uppercase">{d.language}</td>
                <td className="p-3 text-zinc-500">{formatBytes(d.fileSize)}</td>
                <td className="p-3 text-xs">{d.published ? <span className="text-green-700">Published</span> : <span className="text-zinc-400">Hidden</span>}</td>
              </tr>
            ))}
          </tbody>
        </table>
        {docs.length === 0 && <p className="p-6 text-center text-sm text-zinc-500">No documents yet.</p>}
      </div>
    </>
  );
}
