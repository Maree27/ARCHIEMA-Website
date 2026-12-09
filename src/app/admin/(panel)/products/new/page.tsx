import { asc } from "drizzle-orm";
import { ProductForm } from "@/components/admin/ProductForm";
import { db } from "@/lib/db";
import { categories } from "@/lib/db/schema";
import { PageHeader } from "../../PageHeader";

export default async function NewProduct() {
  const cats = await db.select().from(categories).orderBy(asc(categories.sortOrder));
  return (
    <>
      <PageHeader title="New product" />
      <ProductForm categories={cats} />
    </>
  );
}
