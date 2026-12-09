"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

export function NavLinks({ items }: { items: { href: string; label: string }[] }) {
  const pathname = usePathname();
  return (
    <nav className="hidden items-center gap-1 lg:flex">
      {items.map((item) => {
        const active = pathname === item.href || pathname.startsWith(item.href + "/");
        return (
          <Link
            key={item.href}
            href={item.href}
            className={`rounded-full px-3.5 py-2 text-[0.92rem] font-medium transition hover:bg-stone ${
              active ? "text-archiema" : "text-ink/80"
            }`}
          >
            {item.label}
          </Link>
        );
      })}
    </nav>
  );
}
