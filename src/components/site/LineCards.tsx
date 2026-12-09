import Link from "next/link";
import type { Dictionary, Locale } from "@/lib/i18n";
import { ArrowRight } from "./Icons";
import { ProductVisual } from "./ProductVisual";

export function LineCards({ locale, dict }: { locale: Locale; dict: Dictionary }) {
  const lines = [
    { key: "archiema" as const, name: "ARCHIEMA", bg: "from-ink via-ink-2 to-forest" },
    { key: "lys" as const, name: "LYS", bg: "from-lys to-lys-dark" },
  ];
  return (
    <div className="grid gap-6 md:grid-cols-2">
      {lines.map((l) => (
        <Link
          key={l.key}
          href={`/${locale}/products#${l.key}`}
          className={`group relative flex min-h-80 overflow-hidden rounded-3xl bg-gradient-to-br ${l.bg} p-8 text-white md:p-10`}
        >
          <div className="relative z-10 flex max-w-[60%] flex-col">
            <div className="eyebrow text-white/70">{dict.lines[l.key].tagline}</div>
            <h3 className="mt-3 text-4xl font-extrabold tracking-wider">{l.name}</h3>
            <p className="mt-4 leading-relaxed text-white/85">{dict.lines[l.key].description}</p>
            <span className="mt-auto inline-flex items-center gap-2 pt-6 font-semibold">
              {dict.common.discover}
              <ArrowRight className="h-4 w-4 transition group-hover:translate-x-1" />
            </span>
          </div>
          {l.key === "archiema" ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src="/images/extraflex.jpg" alt="" className="absolute right-6 bottom-6 h-56 w-48 rounded-2xl object-cover shadow-2xl transition duration-500 group-hover:scale-105 md:h-64 md:w-56" />
          ) : (
          <ProductVisual
            line={l.key}
            name={l.name}
            code={l.key === "lys" ? "COAT" : "C2TE S1"}
            className="absolute -right-6 bottom-0 h-64 w-64 opacity-95 transition duration-500 group-hover:scale-105 md:h-72 md:w-72"
          />
          )}
        </Link>
      ))}
    </div>
  );
}
