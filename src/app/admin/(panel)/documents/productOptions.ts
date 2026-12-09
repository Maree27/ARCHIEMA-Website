import { asc } from "drizzle-orm";
import { db } from "@/lib/db";
import { products } from "@/lib/db/schema";
import { defaultLocale, pick } from "@/lib/i18n/config";

export async function productOptions() {
  const rows = await db.select().from(products).orderBy(asc(products.line), asc(products.sortOrder));
  return rows.map((p) => ({ id: p.id, line: p.line, name: pick(p.translations, defaultLocale)?.name ?? p.slug }));
}
