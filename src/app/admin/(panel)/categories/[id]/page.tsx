import { eq } from "drizzle-orm";
import { notFound } from "next/navigation";
import { deleteCategory } from "@/app/admin/actions";
import { CategoryForm } from "@/components/admin/CategoryForm";
import { DeleteButton } from "@/components/admin/ui";
import { db } from "@/lib/db";
import { categories } from "@/lib/db/schema";
import { PageHeader } from "../../PageHeader";

export default async function EditCategory({ params }: PageProps<"/admin/categories/[id]">) {
  const { id } = await params;
  const [category] = await db.select().from(categories).where(eq(categories.id, Number(id) || 0));
  if (!category) notFound();
  return (
    <>
      <PageHeader title="Edit product family" />
      <form action={deleteCategory} className="mb-6">
        <input type="hidden" name="id" value={category.id} />
        <DeleteButton label="Delete family" confirmText="Delete this family? Its products are kept but will have no family." />
      </form>
      <CategoryForm category={category} />
    </>
  );
}
