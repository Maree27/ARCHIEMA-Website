"use client";

import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { localeNames, locales, type Locale } from "@/lib/i18n/config";
import { Globe } from "./Icons";

export function LanguageSwitcher({ locale, label, dark = false }: { locale: Locale; label: string; dark?: boolean }) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const onClick = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("click", onClick);
    return () => document.removeEventListener("click", onClick);
  }, [open]);

  const hrefFor = (l: Locale) => {
    const parts = pathname.split("/");
    parts[1] = l;
    return parts.join("/") || `/${l}`;
  };

  return (
    <div ref={ref} className="relative">
      <button
        type="button"
        aria-label={label}
        aria-expanded={open}
        onClick={() => setOpen((o) => !o)}
        className={`flex items-center gap-1.5 rounded-full px-3 py-2 text-sm font-semibold uppercase transition ${
          dark ? "text-white hover:bg-white/10" : "text-ink hover:bg-black/5"
        }`}
      >
        <Globe />
        {locale}
      </button>
      {open && (
        <ul className="absolute right-0 z-50 mt-2 w-48 overflow-hidden rounded-xl border border-black/5 bg-white py-1 text-sm text-ink shadow-xl">
          {locales.map((l) => (
            <li key={l}>
              {/* Full page load so the whole layout re-renders in the new language */}
              <a
                href={hrefFor(l)}
                hrefLang={l}
                onClick={() => {
                  document.cookie = `NEXT_LOCALE=${l}; path=/; max-age=31536000; samesite=lax`;
                }}
                className={`flex items-center justify-between px-4 py-2 hover:bg-stone ${l === locale ? "font-semibold text-archiema" : ""}`}
              >
                {localeNames[l]}
                <span className="text-xs uppercase text-muted">{l}</span>
              </a>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
