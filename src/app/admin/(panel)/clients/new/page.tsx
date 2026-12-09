import { ClientForm } from "@/components/admin/ClientForm";
import { PageHeader } from "../../PageHeader";

export default function NewClient() {
  return (
    <>
      <PageHeader title="Add client" />
      <ClientForm />
    </>
  );
}
