import { asc } from "drizzle-orm";
import { removeAdmin } from "@/app/admin/actions";
import { AddAdminForm, ChangePasswordForm } from "@/components/admin/AccountForms";
import { DeleteButton } from "@/components/admin/ui";
import { requireAdmin } from "@/lib/auth";
import { db } from "@/lib/db";
import { adminUsers } from "@/lib/db/schema";
import { PageHeader } from "../PageHeader";

export default async function AccountPage() {
  const me = await requireAdmin();
  const admins = await db.select({ id: adminUsers.id, email: adminUsers.email, name: adminUsers.name }).from(adminUsers).orderBy(asc(adminUsers.id));
  return (
    <>
      <PageHeader title="Account & admins" />
      <div className="grid gap-6 xl:grid-cols-2">
        <section className="rounded-xl bg-white p-6 ring-1 ring-zinc-200">
          <h2 className="mb-4 font-bold">Change your password</h2>
          <ChangePasswordForm />
        </section>
        <section className="rounded-xl bg-white p-6 ring-1 ring-zinc-200">
          <h2 className="mb-4 font-bold">Admin users</h2>
          <ul className="mb-6 divide-y divide-zinc-100 text-sm">
            {admins.map((a) => (
              <li key={a.id} className="flex items-center justify-between py-2">
                <span>
                  <span className="font-semibold">{a.name || a.email}</span>
                  {a.name && <span className="text-zinc-500"> · {a.email}</span>}
                  {a.id === me.id && <span className="ml-2 text-xs text-zinc-400">(you)</span>}
                </span>
                {a.id !== me.id && (
                  <form action={removeAdmin}>
                    <input type="hidden" name="id" value={a.id} />
                    <DeleteButton label="Remove" confirmText="Remove this admin?" />
                  </form>
                )}
              </li>
            ))}
          </ul>
          <h3 className="mb-3 text-sm font-bold">Add another admin</h3>
          <AddAdminForm />
        </section>
      </div>
    </>
  );
}
