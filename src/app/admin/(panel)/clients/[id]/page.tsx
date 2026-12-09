import { eq } from "drizzle-orm";
import { notFound } from "next/navigation";
import { deleteClient } from "@/app/admin/actions";
import { ClientForm } from "@/components/admin/ClientForm";
import { DeleteButton } from "@/components/admin/ui";
import { db } from "@/lib/db";
import { clients } from "@/lib/db/schema";
import { PageHeader } from "../../PageHeader";

export default async function EditClient({ params }: PageProps<"/admin/clients/[id]">) {
  const { id } = await params;
  const [client] = await db.select().from(clients).where(eq(clients.id, Number(id) || 0));
  if (!client) notFound();
  return (
    <>
      <PageHeader title={`Edit: ${client.name}`} />
      <form action={deleteClient} className="mb-6">
        <input type="hidden" name="id" value={client.id} />
        <DeleteButton label="Delete client" />
      </form>
      <ClientForm client={client} />
    </>
  );
}
