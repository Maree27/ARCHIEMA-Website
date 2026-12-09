import { eq } from "drizzle-orm";
import { notFound } from "next/navigation";
import { deleteDocument } from "@/app/admin/actions";
import { DocumentForm } from "@/components/admin/DocumentForm";
import { DeleteButton } from "@/components/admin/ui";
import { db } from "@/lib/db";
import { documents } from "@/lib/db/schema";
import { PageHeader } from "../../PageHeader";
import { productOptions } from "../productOptions";

export default async function EditDocument({ params }: PageProps<"/admin/documents/[id]">) {
  const { id } = await params;
  const [doc] = await db.select().from(documents).where(eq(documents.id, Number(id) || 0));
  if (!doc) notFound();
  return (
    <>
      <PageHeader title="Edit document" />
      <form action={deleteDocument} className="mb-6">
        <input type="hidden" name="id" value={doc.id} />
        <DeleteButton label="Delete document" />
      </form>
      <DocumentForm doc={doc} products={await productOptions()} />
    </>
  );
}
