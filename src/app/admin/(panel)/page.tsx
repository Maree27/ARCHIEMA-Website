import { count, desc, eq } from "drizzle-orm";
import Link from "next/link";
import { db } from "@/lib/db";
import { clients, contactMessages, documents, products } from "@/lib/db/schema";
import { PageHeader } from "./PageHeader";

export default async function Dashboard() {
  const [[p], [d], [c], [m], recent] = await Promise.all([
    db.select({ n: count() }).from(products),
    db.select({ n: count() }).from(documents),
    db.select({ n: count() }).from(clients),
    db.select({ n: count() }).from(contactMessages).where(eq(contactMessages.read, false)),
    db.select().from(contactMessages).orderBy(desc(contactMessages.createdAt)).limit(5),
  ]);
  const cards = [
    { label: "Products", n: p.n, href: "/admin/products", add: "/admin/products/new" },
    { label: "Catalogues & datasheets", n: d.n, href: "/admin/documents", add: "/admin/documents/new" },
    { label: "Client logos", n: c.n, href: "/admin/clients", add: "/admin/clients/new" },
    { label: "Unread messages", n: m.n, href: "/admin/messages" },
  ];
  return (
    <>
      <PageHeader title="Dashboard" text="Manage the content of the ARCHIEMA website." />
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {cards.map((card) => (
          <div key={card.label} className="rounded-xl bg-white p-5 ring-1 ring-zinc-200">
            <div className="text-sm text-zinc-500">{card.label}</div>
            <div className="mt-1 text-3xl font-extrabold">{card.n}</div>
            <div className="mt-3 flex gap-3 text-sm font-semibold">
              <Link href={card.href} className="text-ink hover:underline">Open</Link>
              {card.add && <Link href={card.add} className="text-archiema hover:underline">+ Add new</Link>}
            </div>
          </div>
        ))}
      </div>
      <div className="mt-8 rounded-xl bg-white p-5 ring-1 ring-zinc-200">
        <h2 className="font-bold">Latest contact messages</h2>
        {recent.length === 0 ? (
          <p className="mt-3 text-sm text-zinc-500">No messages yet.</p>
        ) : (
          <ul className="mt-3 divide-y divide-zinc-100">
            {recent.map((r) => (
              <li key={r.id} className="flex items-center justify-between gap-4 py-3 text-sm">
                <span className="min-w-0">
                  <span className={r.read ? "" : "font-bold"}>{r.name}</span>
                  <span className="text-zinc-500"> · {r.email}</span>
                  <span className="block truncate text-zinc-500">{r.message}</span>
                </span>
                <span className="shrink-0 text-xs text-zinc-400">{r.createdAt.toLocaleDateString("en-GB")}</span>
              </li>
            ))}
          </ul>
        )}
      </div>
    </>
  );
}
