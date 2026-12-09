"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const items = [
  { href: "/admin", label: "Dashboard" },
  { href: "/admin/products", label: "Products" },
  { href: "/admin/categories", label: "Product families" },
  { href: "/admin/documents", label: "Catalogues & datasheets" },
  { href: "/admin/clients", label: "Client logos" },
  { href: "/admin/messages", label: "Contact messages" },
  { href: "/admin/account", label: "Account & admins" },
];

export function Sidebar({ unread }: { unread: number }) {
  const pathname = usePathname();
  return (
    <nav className="flex gap-1 overflow-x-auto lg:flex-col">
      {items.map((i) => {
        const active = i.href === "/admin" ? pathname === "/admin" : pathname.startsWith(i.href);
        return (
          <Link
            key={i.href}
            href={i.href}
            className={`flex shrink-0 items-center justify-between rounded-lg px-3 py-2 text-sm font-medium ${active ? "bg-white/10 text-white" : "text-white/60 hover:text-white"}`}
          >
            {i.label}
            {i.href === "/admin/messages" && unread > 0 && (
              <span className="ml-2 rounded-full bg-archiema px-2 text-xs font-bold text-white">{unread}</span>
            )}
          </Link>
        );
      })}
    </nav>
  );
}
