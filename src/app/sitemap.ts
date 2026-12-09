import type { MetadataRoute } from "next";
import { eq } from "drizzle-orm";
import { db } from "@/lib/db";
import { products } from "@/lib/db/schema";
import { locales } from "@/lib/i18n/config";
import { site } from "@/lib/site";

export const dynamic = "force-dynamic";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const pages = ["", "/products", "/applications", "/clients", "/downloads", "/company", "/contact"];
  const prods = await db.select({ slug: products.slug, updatedAt: products.updatedAt }).from(products).where(eq(products.published, true));
  const entries: MetadataRoute.Sitemap = [];
  for (const l of locales) {
    for (const p of pages) entries.push({ url: `${site.url}/${l}${p}` });
    for (const p of prods) entries.push({ url: `${site.url}/${l}/products/${p.slug}`, lastModified: p.updatedAt });
  }
  return entries;
}
