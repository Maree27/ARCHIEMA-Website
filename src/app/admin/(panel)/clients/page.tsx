import { asc } from "drizzle-orm";
import Link from "next/link";
import { db } from "@/lib/db";
import { clients } from "@/lib/db/schema";
import { fileUrl } from "@/lib/utils";
import { PageHeader } from "../PageHeader";

export default async function AdminClients() {
  const rows = await db.select().from(clients).orderBy(asc(clients.sortOrder), asc(clients.id));
  return (
    <>
      <PageHeader title="Client logos" text="Logos shown on the Clients page and, if featured, on the home page." action={{ href: "/admin/clients/new", label: "+ Add client" }} />
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6">
        {rows.map((c) => (
          <Link key={c.id} href={`/admin/clients/${c.id}`} className="group rounded-xl bg-white p-4 ring-1 ring-zinc-200 hover:ring-archiema">
            <div className="flex h-20 items-center justify-center">
              {c.logoKey ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={fileUrl(c.logoKey)!} alt={c.name} className="max-h-full max-w-full object-contain" />
              ) : (
                <span className="text-xs text-zinc-400">No logo</span>
              )}
            </div>
            <div className="mt-3 truncate text-sm font-semibold">{c.name}</div>
            <div className="text-xs text-zinc-500">
              {c.published ? "Visible" : "Hidden"}
              {c.featured && " · Home page"}
            </div>
          </Link>
        ))}
      </div>
      {rows.length === 0 && <p className="rounded-xl bg-white p-6 text-center text-sm text-zinc-500 ring-1 ring-zinc-200">No clients yet.</p>}
    </>
  );
}
