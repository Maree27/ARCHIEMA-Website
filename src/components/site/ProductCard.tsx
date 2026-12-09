import Link from "next/link";
import type { Product } from "@/lib/db/schema";
import { pick, type Locale } from "@/lib/i18n/config";
import { fileUrl } from "@/lib/utils";
import { ArrowRight } from "./Icons";
import { ProductVisual } from "./ProductVisual";

export function ProductCard({ product, locale, cta }: { product: Product; locale: Locale; cta: string }) {
  const t = pick(product.translations, locale);
  const name = t?.name || product.slug;
  const img = fileUrl(product.image);
  const accent = product.line === "lys" ? "text-lys" : "text-archiema";
  return (
    <Link
      href={`/${locale}/products/${product.slug}`}
      className="group flex flex-col overflow-hidden rounded-2xl border border-black/5 bg-white transition hover:-translate-y-1 hover:shadow-xl"
    >
      <div className={`bg-concrete relative flex aspect-[4/3] items-center justify-center overflow-hidden ${img ? "" : "p-6"}`}>
        {img ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={img} alt={name} className="h-full w-full object-cover transition duration-500 group-hover:scale-105" />
        ) : (
          <ProductVisual line={product.line} name={name} code={product.code} className="h-full w-full transition group-hover:scale-105" />
        )}
      </div>
      <div className="flex flex-1 flex-col p-6">
        <div className={`eyebrow ${accent}`}>
          {product.line === "lys" ? "LYS" : "ARCHIEMA"}
          {product.code && <span className="ml-2 text-muted">· {product.code}</span>}
        </div>
        <h3 className="mt-2 text-lg font-bold leading-snug">{name}</h3>
        {t?.summary && <p className="mt-2 line-clamp-3 text-sm leading-relaxed text-muted">{t.summary}</p>}
        <span className={`mt-auto inline-flex items-center gap-1.5 pt-5 text-sm font-semibold ${accent}`}>
          {cta}
          <ArrowRight className="h-4 w-4 transition group-hover:translate-x-1" />
        </span>
      </div>
    </Link>
  );
}
