"use client";

import Link from "next/link";
import { useState } from "react";
import { Close, Menu } from "./Icons";

export function MobileNav({ items, label, dark }: { items: { href: string; label: string }[]; label: string; dark?: boolean }) {
  const [open, setOpen] = useState(false);

  return (
    <div className="lg:hidden">
      <button
        type="button"
        aria-label={label}
        aria-expanded={open}
        onClick={() => setOpen(true)}
        className={`rounded-full p-2 ${dark ? "text-white" : "text-ink"}`}
      >
        <Menu />
      </button>
      {open && (
        <div className="fixed inset-0 z-50 bg-ink/95 p-6 text-white backdrop-blur">
          <div className="flex justify-end">
            <button type="button" aria-label="Close" onClick={() => setOpen(false)} className="p-2">
              <Close />
            </button>
          </div>
          <nav className="mt-8 flex flex-col gap-2">
            {items.map((item) => (
              <Link key={item.href} href={item.href} onClick={() => setOpen(false)} className="border-b border-white/10 py-4 text-2xl font-semibold">
                {item.label}
              </Link>
            ))}
          </nav>
        </div>
      )}
    </div>
  );
}
