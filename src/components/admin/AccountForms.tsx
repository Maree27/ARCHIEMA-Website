"use client";

import { addAdmin, changePassword } from "@/app/admin/actions";
import { FormMessage, SubmitButton, useFormAction } from "./ui";

export function ChangePasswordForm() {
  const { state, onSubmit, pending } = useFormAction(changePassword);
  return (
    <form method="post" onSubmit={onSubmit} className="space-y-4">
      <FormMessage state={state} />
      <div>
        <label className="label">Current password</label>
        <input type="password" name="current" required autoComplete="current-password" className="field" />
      </div>
      <div>
        <label className="label">New password (min. 10 characters)</label>
        <input type="password" name="next" required minLength={10} autoComplete="new-password" className="field" />
      </div>
      <SubmitButton pending={pending}>Change password</SubmitButton>
    </form>
  );
}

export function AddAdminForm() {
  const { state, onSubmit, pending } = useFormAction(addAdmin);
  return (
    <form method="post" onSubmit={onSubmit} className="space-y-4">
      <FormMessage state={state} />
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label className="label">Name</label>
          <input name="name" className="field" />
        </div>
        <div>
          <label className="label">Email</label>
          <input type="email" name="email" required className="field" />
        </div>
      </div>
      <div>
        <label className="label">Temporary password (min. 10 characters)</label>
        <input type="password" name="password" required minLength={10} autoComplete="new-password" className="field" />
      </div>
      <SubmitButton pending={pending}>Add admin</SubmitButton>
    </form>
  );
}
