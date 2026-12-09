"use client";

import { useActionState, useState, useTransition, type FormEvent, type ReactNode } from "react";
import type { FormState } from "@/app/admin/actions";
import { useFormStatus } from "react-dom";
import { defaultLocale, localeNames, locales, type Locale } from "@/lib/i18n/config";

/**
 * Runs a Server Action from a form without React's automatic form reset,
 * so the admin keeps what they typed when the server returns an error.
 */
export function useFormAction(fn: (prev: FormState, fd: FormData) => Promise<FormState>) {
  const [state, dispatch, pending] = useActionState<FormState, FormData>(fn, {});
  const [, startTransition] = useTransition();
  const onSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    startTransition(() => dispatch(fd));
  };
  return { state, onSubmit, pending };
}

export function SubmitButton({ children, className = "", pending: pendingProp }: { children: ReactNode; className?: string; pending?: boolean }) {
  const status = useFormStatus();
  const pending = pendingProp ?? status.pending;
  return (
    <button type="submit" disabled={pending} className={`rounded-lg bg-ink px-5 py-2.5 text-sm font-semibold text-white hover:bg-black disabled:opacity-50 ${className}`}>
      {pending ? "Saving…" : children}
    </button>
  );
}

export function DeleteButton({ label = "Delete", confirmText = "Delete this item? This cannot be undone." }: { label?: string; confirmText?: string }) {
  return (
    <button
      type="submit"
      className="rounded-lg px-3 py-1.5 text-sm font-semibold text-red-600 hover:bg-red-50"
      onClick={(e) => {
        if (!window.confirm(confirmText)) e.preventDefault();
      }}
    >
      {label}
    </button>
  );
}

export function FormMessage({ state }: { state: { error?: string; ok?: string } }) {
  if (state.error) return <p className="rounded-lg bg-red-50 px-4 py-3 text-sm text-red-700 ring-1 ring-red-200">{state.error}</p>;
  if (state.ok) return <p className="rounded-lg bg-green-50 px-4 py-3 text-sm text-green-800 ring-1 ring-green-200">{state.ok}</p>;
  return null;
}

/**
 * Tabs with one panel per language. All panels stay in the form (only hidden),
 * so every language is submitted together.
 */
export function LocaleTabs({ render, filled = [] }: { render: (locale: Locale) => ReactNode; filled?: Locale[] }) {
  const [active, setActive] = useState<Locale>(defaultLocale);
  return (
    <div className="rounded-xl ring-1 ring-zinc-200">
      <div className="flex flex-wrap gap-1 border-b border-zinc-200 bg-zinc-50 p-1.5">
        {locales.map((l) => (
          <button
            key={l}
            type="button"
            onClick={() => setActive(l)}
            title={localeNames[l]}
            className={`relative rounded-md px-3 py-1.5 text-xs font-bold uppercase ${active === l ? "bg-white text-ink shadow-sm ring-1 ring-zinc-200" : "text-zinc-500 hover:text-ink"}`}
          >
            {l}
            {l === defaultLocale && <span className="ml-1 text-[10px] text-archiema">*</span>}
            {filled.includes(l) && l !== defaultLocale && <span className="absolute top-1 right-1 h-1.5 w-1.5 rounded-full bg-green-500" />}
          </button>
        ))}
      </div>
      <div className="p-4">
        <p className="mb-3 text-xs text-zinc-500">
          {localeNames[active]}
          {active === defaultLocale
            ? " (required, used when another language is left empty)"
            : ` (optional, empty fields fall back to ${localeNames[defaultLocale]})`}
        </p>
        {locales.map((l) => (
          <div key={l} hidden={l !== active} className="space-y-4">
            {render(l)}
          </div>
        ))}
      </div>
    </div>
  );
}

export function Toggle({ name, label, defaultChecked }: { name: string; label: string; defaultChecked?: boolean }) {
  return (
    <label className="flex items-center gap-2.5 text-sm font-medium">
      <input type="checkbox" name={name} defaultChecked={defaultChecked} className="h-4 w-4 accent-archiema" />
      {label}
    </label>
  );
}
