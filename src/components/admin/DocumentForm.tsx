"use client";

import Link from "next/link";
import { saveDocument } from "@/app/admin/actions";
import type { Document } from "@/lib/db/schema";
import { localeNames, locales } from "@/lib/i18n/config";
import { formatBytes } from "@/lib/utils";
import { docTypeLabels } from "@/lib/labels";
import { FormMessage, LocaleTabs, SubmitButton, Toggle, useFormAction } from "./ui";

export function DocumentForm({
  doc,
  products,
  defaultProductId,
}: {
  doc?: Document;
  products: { id: number; name: string; line: string }[];
  defaultProductId?: number;
}) {
  const { state, onSubmit, pending } = useFormAction(saveDocument);
  const title = doc?.title ?? {};
  return (
    <form method="post" onSubmit={onSubmit} className="max-w-3xl space-y-6">
      {doc && <input type="hidden" name="id" value={doc.id} />}
      <FormMessage state={state} />
      <div className="rounded-xl bg-white p-5 ring-1 ring-zinc-200">
        <label className="label">File (PDF, ZIP or image, max 25 MB) {!doc && "*"}</label>
        {doc && (
          <p className="mb-2 text-sm text-zinc-600">
            Current file: <a href={`/files/${doc.fileKey}`} target="_blank" className="font-semibold underline">{doc.fileName}</a> ({formatBytes(doc.fileSize)}). Choose a new file to replace it.
          </p>
        )}
        <input type="file" name="file" required={!doc} accept=".pdf,.zip,image/*" className="block w-full text-sm" />
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label className="label">Document type</label>
          <select name="type" defaultValue={doc?.type ?? "datasheet"} className="field">
            {Object.entries(docTypeLabels).map(([v, l]) => (
              <option key={v} value={v}>{l}</option>
            ))}
          </select>
        </div>
        <div>
          <label className="label">Language of the file</label>
          <select name="language" defaultValue={doc?.language ?? "en"} className="field">
            {locales.map((l) => (
              <option key={l} value={l}>{localeNames[l]}</option>
            ))}
            <option value="multi">Multilingual</option>
          </select>
        </div>
        <div>
          <label className="label">Product (leave empty for a general catalogue)</label>
          <select name="productId" defaultValue={doc?.productId ?? defaultProductId ?? ""} className="field">
            <option value="">— General catalogue —</option>
            {products.map((p) => (
              <option key={p.id} value={p.id}>{p.line.toUpperCase()} · {p.name}</option>
            ))}
          </select>
        </div>
        <div>
          <label className="label">Product line (for general catalogues)</label>
          <select name="line" defaultValue={doc?.line ?? ""} className="field">
            <option value="">Both / none</option>
            <option value="archiema">ARCHIEMA</option>
            <option value="lys">LYS</option>
          </select>
        </div>
        <div>
          <label className="label">Sort order</label>
          <input type="number" name="sortOrder" defaultValue={doc?.sortOrder ?? 0} className="field" />
        </div>
        <div className="flex items-end pb-2">
          <Toggle name="published" label="Published on the website" defaultChecked={doc?.published ?? true} />
        </div>
      </div>
      <LocaleTabs
        filled={locales.filter((l) => title[l])}
        render={(l) => (
          <div>
            <label className="label">Title shown on the website (optional; the document type is used if empty)</label>
            <input name={`title_${l}`} defaultValue={title[l] ?? ""} className="field" />
          </div>
        )}
      />
      <div className="flex items-center gap-3">
        <SubmitButton pending={pending}>{doc ? "Save changes" : "Upload document"}</SubmitButton>
        <Link href="/admin/documents" className="text-sm text-zinc-500 hover:text-ink">Cancel</Link>
      </div>
    </form>
  );
}
