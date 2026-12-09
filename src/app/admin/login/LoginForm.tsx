"use client";

import { login } from "../actions";
import { FormMessage, SubmitButton, useFormAction } from "@/components/admin/ui";

export function LoginForm() {
  const { state, onSubmit, pending } = useFormAction(login);
  return (
    <form method="post" onSubmit={onSubmit} className="space-y-4">
      <FormMessage state={state} />
      <div>
        <label className="label" htmlFor="email">Email</label>
        <input id="email" type="email" name="email" required autoComplete="username" className="field" />
      </div>
      <div>
        <label className="label" htmlFor="password">Password</label>
        <input id="password" type="password" name="password" required autoComplete="current-password" className="field" />
      </div>
      <SubmitButton pending={pending} className="w-full">Sign in</SubmitButton>
    </form>
  );
}
