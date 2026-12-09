"use client";

import Link from "next/link";
import { saveCategory } from "@/app/admin/actions";
import type { Category } from "@/lib/db/schema";
import { defaultLocale, locales } from "@/lib/i18n/config";
import { FormMessage, LocaleTabs, SubmitButton, useFormAction } from "./ui";

export function CategoryForm({ category }: { category?: Category }) {
  const { state, onSubmit, pending } = useFormAction(saveCategory);
  const t = category?.translations ?? {};
  return (
    <form method="post" onSubmit={onSubmit} className="max-w-3xl space-y-6">
      {category && <input type="hidden" name="id" value={category.id} />}
      <FormMessage state={state} />
      <div className="grid gap-4 sm:grid-cols-3">
        <div>
          <label className="label">Product line</label>
          <select name="line" defaultValue={category?.line ?? "archiema"} className="field">
            <option value="archiema">ARCHIEMA</option>
            <option value="lys">LYS</option>
          </select>
        </div>
        <div>
          <label className="label">URL slug</label>
          <input name="slug" defaultValue={category?.slug ?? ""} placeholder="auto from the name" className="field" />
        </div>
        <div>
          <label className="label">Sort order</label>
          <input type="number" name="sortOrder" defaultValue={category?.sortOrder ?? 0} className="field" />
        </div>
      </div>
      <LocaleTabs
        filled={locales.filter((l) => t[l]?.name)}
        render={(l) => (
          <>
            <div>
              <label className="label">Name {l === defaultLocale && "*"}</label>
              <input name={`name_${l}`} defaultValue={t[l]?.name ?? ""} required={l === defaultLocale} className="field" />
            </div>
            <div>
              <label className="label">Short description</label>
              <textarea name={`description_${l}`} defaultValue={t[l]?.description ?? ""} rows={2} className="field" />
            </div>
          </>
        )}
      />
      <div className="flex items-center gap-3">
        <SubmitButton pending={pending}>{category ? "Save changes" : "Create family"}</SubmitButton>
        <Link href="/admin/categories" className="text-sm text-zinc-500 hover:text-ink">Cancel</Link>
      </div>
    </form>
  );
}
