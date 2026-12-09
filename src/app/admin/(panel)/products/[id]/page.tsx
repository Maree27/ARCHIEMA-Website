import { asc, eq } from "drizzle-orm";
import Link from "next/link";
import { notFound } from "next/navigation";
import { deleteProduct } from "@/app/admin/actions";
import { ProductForm } from "@/components/admin/ProductForm";
import { DeleteButton } from "@/components/admin/ui";
import { docTypeLabels } from "@/lib/labels";
import { db } from "@/lib/db";
import { categories, documents, products } from "@/lib/db/schema";
import { defaultLocale, pick } from "@/lib/i18n/config";
import { PageHeader } from "../../PageHeader";

export default async function EditProduct({ params }: PageProps<"/admin/products/[id]">) {
  const { id } = await params;
  const [product] = await db.select().from(products).where(eq(products.id, Number(id) || 0));
  if (!product) notFound();
  const [cats, docs] = await Promise.all([
    db.select().from(categories).orderBy(asc(categories.sortOrder)),
    db.select().from(documents).where(eq(documents.productId, product.id)).orderBy(asc(documents.sortOrder)),
  ]);
  return (
    <>
      <PageHeader title={`Edit: ${pick(product.translations, defaultLocale)?.name ?? product.slug}`} />
      <div className="mb-6 flex flex-wrap items-center gap-4 text-sm">
        <a href={`/${defaultLocale}/products/${product.slug}`} target="_blank" className="font-semibold text-archiema hover:underline">View on website ↗</a>
        <form action={deleteProduct}>
          <input type="hidden" name="id" value={product.id} />
          <DeleteButton label="Delete product" confirmText="Delete this product and all its documents?" />
        </form>
      </div>
      <ProductForm product={product} categories={cats} />
      <section className="mt-10 max-w-3xl rounded-xl bg-white p-5 ring-1 ring-zinc-200">
        <div className="flex items-center justify-between">
          <h2 className="font-bold">Datasheets and documents for this product</h2>
          <Link href={`/admin/documents/new?product=${product.id}`} className="text-sm font-semibold text-archiema hover:underline">+ Upload document</Link>
        </div>
        {docs.length === 0 ? (
          <p className="mt-3 text-sm text-zinc-500">No documents yet.</p>
        ) : (
          <ul className="mt-3 divide-y divide-zinc-100 text-sm">
            {docs.map((d) => (
              <li key={d.id} className="flex justify-between py-2">
                <Link href={`/admin/documents/${d.id}`} className="hover:underline">{pick(d.title, defaultLocale) || d.fileName}</Link>
                <span className="text-zinc-500">{docTypeLabels[d.type]} · {d.language.toUpperCase()}</span>
              </li>
            ))}
          </ul>
        )}
      </section>
    </>
  );
}
