"use client";

import Link from "next/link";
import { useState } from "react";
import { saveProduct } from "@/app/admin/actions";
import type { Category, Product } from "@/lib/db/schema";
import { defaultLocale, locales, pick } from "@/lib/i18n/config";
import { fileUrl } from "@/lib/utils";
import { FormMessage, LocaleTabs, SubmitButton, Toggle, useFormAction } from "./ui";

export function ProductForm({ product, categories }: { product?: Product; categories: Category[] }) {
  const { state, onSubmit, pending } = useFormAction(saveProduct);
  const [line, setLine] = useState(product?.line ?? "archiema");
  const t = product?.translations ?? {};
  const filled = locales.filter((l) => t[l]?.name);
  const img = fileUrl(product?.image);

  return (
    <form method="post" onSubmit={onSubmit} className="grid gap-8 lg:grid-cols-[1fr_320px]">
      {product && <input type="hidden" name="id" value={product.id} />}
      <div className="space-y-6">
        <FormMessage state={state} />
        <LocaleTabs
          filled={filled}
          render={(l) => (
            <>
              <div>
                <label className="label">Product name {l === defaultLocale && "*"}</label>
                <input name={`name_${l}`} defaultValue={t[l]?.name ?? ""} required={l === defaultLocale} className="field" />
              </div>
              <div>
                <label className="label">Short summary (shown on product cards)</label>
                <textarea name={`summary_${l}`} defaultValue={t[l]?.summary ?? ""} rows={2} className="field" />
              </div>
              <div>
                <label className="label">Full description (leave an empty line between paragraphs)</label>
                <textarea name={`description_${l}`} defaultValue={t[l]?.description ?? ""} rows={6} className="field" />
              </div>
              <div>
                <label className="label">Main features (one per line)</label>
                <textarea name={`features_${l}`} defaultValue={(t[l]?.features ?? []).join("\n")} rows={5} className="field" />
              </div>
              <div>
                <label className="label">Technical data (one per line, as “Label: value”)</label>
                <textarea
                  name={`specs_${l}`}
                  defaultValue={(t[l]?.specs ?? []).map(([a, b]) => `${a}: ${b}`).join("\n")}
                  rows={6}
                  placeholder={"Classification: C2TE S1\nCoverage: 3–5 kg/m²\nPackaging: 25 kg bag"}
                  className="field font-mono text-xs"
                />
              </div>
            </>
          )}
        />
      </div>

      <aside className="space-y-5 rounded-xl bg-white p-5 ring-1 ring-zinc-200 lg:sticky lg:top-6 lg:self-start">
        <div>
          <label className="label">Product line</label>
          <select name="line" value={line} onChange={(e) => setLine(e.target.value as "archiema" | "lys")} className="field">
            <option value="archiema">ARCHIEMA (adhesives, mortars)</option>
            <option value="lys">LYS (paints, coatings)</option>
          </select>
        </div>
        <div>
          <label className="label">Family / category</label>
          <select name="categoryId" defaultValue={product?.categoryId ?? ""} key={line} className="field">
            <option value="">— None —</option>
            {categories
              .filter((c) => c.line === line)
              .map((c) => (
                <option key={c.id} value={c.id}>
                  {pick(c.translations, defaultLocale)?.name ?? c.slug}
                </option>
              ))}
          </select>
        </div>
        <div>
          <label className="label">Product code</label>
          <input name="code" defaultValue={product?.code ?? ""} placeholder="e.g. C2TE S1" className="field" />
        </div>
        <div>
          <label className="label">URL slug</label>
          <input name="slug" defaultValue={product?.slug ?? ""} placeholder="auto from the name" className="field" />
        </div>
        <div>
          <label className="label">Product photo (PNG, JPG, WebP, SVG)</label>
          {img && (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={img} alt="" className="mb-2 h-32 w-full rounded-lg bg-zinc-50 object-contain ring-1 ring-zinc-200" />
          )}
          <input type="file" name="image" accept="image/*" className="block w-full text-sm" />
          {img && <div className="mt-2"><Toggle name="removeImage" label="Remove current photo" /></div>}
        </div>
        <div>
          <label className="label">Sort order (lower first)</label>
          <input type="number" name="sortOrder" defaultValue={product?.sortOrder ?? 0} className="field" />
        </div>
        <div className="space-y-2">
          <Toggle name="published" label="Published on the website" defaultChecked={product?.published ?? true} />
          <Toggle name="featured" label="Featured on the home page" defaultChecked={product?.featured ?? false} />
        </div>
        <div className="flex items-center gap-3 border-t border-zinc-100 pt-4">
          <SubmitButton pending={pending}>{product ? "Save changes" : "Create product"}</SubmitButton>
          <Link href="/admin/products" className="text-sm text-zinc-500 hover:text-ink">Cancel</Link>
        </div>
      </aside>
    </form>
  );
}
