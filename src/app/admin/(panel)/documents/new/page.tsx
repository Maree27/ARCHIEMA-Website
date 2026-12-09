import { DocumentForm } from "@/components/admin/DocumentForm";
import { PageHeader } from "../../PageHeader";
import { productOptions } from "../productOptions";

export default async function NewDocument({ searchParams }: PageProps<"/admin/documents/new">) {
  const sp = await searchParams;
  const pid = Number(sp.product) || undefined;
  return (
    <>
      <PageHeader title="Upload document" />
      <DocumentForm products={await productOptions()} defaultProductId={pid} />
    </>
  );
}
