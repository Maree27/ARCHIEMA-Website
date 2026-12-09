import { count, eq } from "drizzle-orm";
import Link from "next/link";
import { Logo } from "@/components/site/Logo";
import { requireAdmin } from "@/lib/auth";
import { db } from "@/lib/db";
import { contactMessages } from "@/lib/db/schema";
import { defaultLocale } from "@/lib/i18n/config";
import { logout } from "../actions";
import { Sidebar } from "./Sidebar";

export default async function PanelLayout({ children }: { children: React.ReactNode }) {
  const user = await requireAdmin();
  const [{ value: unread }] = await db.select({ value: count() }).from(contactMessages).where(eq(contactMessages.read, false));
  return (
    <div className="min-h-screen lg:grid lg:grid-cols-[250px_1fr]">
      <aside className="bg-ink p-4 text-white lg:sticky lg:top-0 lg:flex lg:h-screen lg:flex-col lg:p-5">
        <div className="mb-4 flex items-center justify-between lg:mb-8">
          <Link href="/admin"><Logo light /></Link>
        </div>
        <Sidebar unread={unread} />
        <div className="mt-4 border-t border-white/10 pt-4 text-xs text-white/50 lg:mt-auto">
          <div className="truncate">{user.email}</div>
          <div className="mt-2 flex gap-3">
            <a href={`/${defaultLocale}`} target="_blank" className="hover:text-white">View website ↗</a>
            <form action={logout}>
              <button type="submit" className="hover:text-white">Sign out</button>
            </form>
          </div>
        </div>
      </aside>
      <main className="p-5 md:p-8 lg:p-10">{children}</main>
    </div>
  );
}
