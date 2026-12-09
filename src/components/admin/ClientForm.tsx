"use client";

import Link from "next/link";
import { saveClient } from "@/app/admin/actions";
import type { Client } from "@/lib/db/schema";
import { fileUrl } from "@/lib/utils";
import { FormMessage, SubmitButton, Toggle, useFormAction } from "./ui";

export function ClientForm({ client }: { client?: Client }) {
  const { state, onSubmit, pending } = useFormAction(saveClient);
  const logo = fileUrl(client?.logoKey);
  return (
    <form method="post" onSubmit={onSubmit} className="max-w-xl space-y-5">
      {client && <input type="hidden" name="id" value={client.id} />}
      <FormMessage state={state} />
      <div>
        <label className="label">Client name *</label>
        <input name="name" required defaultValue={client?.name ?? ""} className="field" />
      </div>
      <div>
        <label className="label">Website (optional)</label>
        <input name="website" defaultValue={client?.website ?? ""} placeholder="https://" className="field" />
      </div>
      <div>
        <label className="label">Logo (SVG or PNG with transparent background works best)</label>
        {logo && (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={logo} alt="" className="mb-2 h-24 w-48 rounded-lg bg-zinc-50 object-contain p-3 ring-1 ring-zinc-200" />
        )}
        <input type="file" name="logo" accept="image/*" className="block w-full text-sm" />
        {logo && <div className="mt-2"><Toggle name="removeLogo" label="Remove current logo" /></div>}
      </div>
      <div>
        <label className="label">Sort order</label>
        <input type="number" name="sortOrder" defaultValue={client?.sortOrder ?? 0} className="field" />
      </div>
      <div className="space-y-2">
        <Toggle name="published" label="Show on the Clients page" defaultChecked={client?.published ?? true} />
        <Toggle name="featured" label="Also show on the home page" defaultChecked={client?.featured ?? true} />
      </div>
      <div className="flex items-center gap-3">
        <SubmitButton pending={pending}>{client ? "Save changes" : "Add client"}</SubmitButton>
        <Link href="/admin/clients" className="text-sm text-zinc-500 hover:text-ink">Cancel</Link>
      </div>
    </form>
  );
}
