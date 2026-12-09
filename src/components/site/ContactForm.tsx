"use client";

import { useActionState } from "react";
import { sendContact, type ContactState } from "@/app/[lang]/contact/actions";
import type { Dictionary } from "@/lib/i18n";

export function ContactForm({ dict, locale, product }: { dict: Dictionary["contact"]; locale: string; product?: string }) {
  const [state, action, pending] = useActionState<ContactState, FormData>(sendContact, { status: "idle" });

  if (state.status === "success") {
    return <div className="rounded-2xl bg-green-50 p-8 text-green-900 ring-1 ring-green-200">{dict.success}</div>;
  }

  const input = "w-full rounded-xl border border-black/10 bg-white px-4 py-3 outline-none transition focus:border-archiema focus:ring-2 focus:ring-archiema/20";
  return (
    <form action={action} className="grid gap-5 sm:grid-cols-2">
      <input type="hidden" name="locale" value={locale} />
      <input type="text" name="website" tabIndex={-1} autoComplete="off" className="hidden" aria-hidden />
      <label className="block">
        <span className="mb-1.5 block text-sm font-semibold">{dict.name} *</span>
        <input name="name" required minLength={2} className={input} />
      </label>
      <label className="block">
        <span className="mb-1.5 block text-sm font-semibold">{dict.email} *</span>
        <input name="email" type="email" required className={input} />
      </label>
      <label className="block">
        <span className="mb-1.5 block text-sm font-semibold">{dict.company}</span>
        <input name="company" className={input} />
      </label>
      <label className="block">
        <span className="mb-1.5 block text-sm font-semibold">{dict.phone}</span>
        <input name="phone" type="tel" className={input} />
      </label>
      <label className="block sm:col-span-2">
        <span className="mb-1.5 block text-sm font-semibold">{dict.message} *</span>
        <textarea name="message" required minLength={5} rows={6} defaultValue={product ? `${product}\n\n` : ""} className={input} />
      </label>
      <label className="flex items-center gap-3 text-sm sm:col-span-2">
        <input type="checkbox" name="privacy" required className="h-4 w-4 accent-archiema" />
        {dict.privacy}
      </label>
      {state.status === "error" && <p className="text-sm text-red-600 sm:col-span-2">{dict.error}</p>}
      <div className="sm:col-span-2">
        <button type="submit" disabled={pending} className="btn btn-primary disabled:opacity-60">
          {pending ? dict.sending : dict.submit}
        </button>
      </div>
    </form>
  );
}
