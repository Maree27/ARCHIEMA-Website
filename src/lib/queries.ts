import "server-only";
import { and, asc, eq, isNull, ne, or } from "drizzle-orm";
import { db } from "./db";
import { categories, clients, documents, products, type ProductLine } from "./db/schema";

const productOrder = [asc(products.sortOrder), asc(products.id)];

export async function getCatalog() {
  const [cats, prods] = await Promise.all([
    db.select().from(categories).orderBy(asc(categories.sortOrder), asc(categories.id)),
    db.select().from(products).where(eq(products.published, true)).orderBy(...productOrder),
  ]);
  return cats.map((c) => ({ ...c, products: prods.filter((p) => p.categoryId === c.id) }));
}

export async function getFeaturedProducts(limit = 6) {
  return db
    .select()
    .from(products)
    .where(and(eq(products.published, true), eq(products.featured, true)))
    .orderBy(...productOrder)
    .limit(limit);
}

export async function getProductPage(slug: string) {
  const [product] = await db
    .select()
    .from(products)
    .where(and(eq(products.slug, slug), eq(products.published, true)));
  if (!product) return null;

  const [category] = product.categoryId
    ? await db.select().from(categories).where(eq(categories.id, product.categoryId))
    : [];

  const [docs, catalogues, related] = await Promise.all([
    db
      .select()
      .from(documents)
      .where(and(eq(documents.productId, product.id), eq(documents.published, true)))
      .orderBy(asc(documents.sortOrder), asc(documents.id)),
    // General catalogues of the same line are offered on every product page too.
    db
      .select()
      .from(documents)
      .where(
        and(
          isNull(documents.productId),
          eq(documents.type, "catalog"),
          eq(documents.published, true),
          or(eq(documents.line, product.line), isNull(documents.line)),
        ),
      )
      .orderBy(asc(documents.sortOrder), asc(documents.id)),
    db
      .select()
      .from(products)
      .where(
        and(
          eq(products.published, true),
          ne(products.id, product.id),
          product.categoryId ? eq(products.categoryId, product.categoryId) : eq(products.line, product.line),
        ),
      )
      .orderBy(...productOrder)
      .limit(3),
  ]);

  return { product, category: category ?? null, documents: [...docs, ...catalogues], related };
}

export async function getDownloads() {
  const [general, productDocs, prods] = await Promise.all([
    db
      .select()
      .from(documents)
      .where(and(isNull(documents.productId), eq(documents.published, true)))
      .orderBy(asc(documents.sortOrder), asc(documents.id)),
    db
      .select()
      .from(documents)
      .where(eq(documents.published, true))
      .orderBy(asc(documents.sortOrder), asc(documents.id)),
    db.select().from(products).where(eq(products.published, true)).orderBy(...productOrder),
  ]);
  const byProduct = prods
    .map((p) => ({ product: p, documents: productDocs.filter((d) => d.productId === p.id) }))
    .filter((g) => g.documents.length > 0);
  return { general, byProduct };
}

export async function getClients(featuredOnly = false) {
  return db
    .select()
    .from(clients)
    .where(featuredOnly ? and(eq(clients.published, true), eq(clients.featured, true)) : eq(clients.published, true))
    .orderBy(asc(clients.sortOrder), asc(clients.id));
}

export type { ProductLine };
