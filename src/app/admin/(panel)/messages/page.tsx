import { desc } from "drizzle-orm";
import { deleteMessage, toggleMessageRead } from "@/app/admin/actions";
import { DeleteButton } from "@/components/admin/ui";
import { db } from "@/lib/db";
import { contactMessages } from "@/lib/db/schema";
import { PageHeader } from "../PageHeader";

export default async function AdminMessages() {
  const rows = await db.select().from(contactMessages).orderBy(desc(contactMessages.createdAt));
  return (
    <>
      <PageHeader title="Contact messages" text="Messages sent from the website contact form." />
      <div className="space-y-4">
        {rows.map((m) => (
          <div key={m.id} className={`rounded-xl bg-white p-5 ring-1 ${m.read ? "ring-zinc-200" : "ring-archiema"}`}>
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div className="text-sm">
                <div className="font-bold">
                  {!m.read && <span className="mr-2 rounded bg-archiema px-1.5 py-0.5 text-xs text-white">NEW</span>}
                  {m.name} {m.company && <span className="font-normal text-zinc-500">· {m.company}</span>}
                </div>
                <div className="text-zinc-500">
                  <a href={`mailto:${m.email}`} className="hover:underline">{m.email}</a>
                  {m.phone && <> · {m.phone}</>} · {m.locale.toUpperCase()} · {m.createdAt.toLocaleString("en-GB")}
                </div>
              </div>
              <div className="flex items-center gap-1">
                <form action={toggleMessageRead}>
                  <input type="hidden" name="id" value={m.id} />
                  <input type="hidden" name="read" value={m.read ? "0" : "1"} />
                  <button className="rounded-lg px-3 py-1.5 text-sm font-semibold hover:bg-zinc-100">{m.read ? "Mark unread" : "Mark read"}</button>
                </form>
                <form action={deleteMessage}>
                  <input type="hidden" name="id" value={m.id} />
                  <DeleteButton />
                </form>
              </div>
            </div>
            <p className="mt-3 text-sm whitespace-pre-line text-zinc-700">{m.message}</p>
          </div>
        ))}
        {rows.length === 0 && <p className="rounded-xl bg-white p-6 text-center text-sm text-zinc-500 ring-1 ring-zinc-200">No messages yet.</p>}
      </div>
    </>
  );
}
