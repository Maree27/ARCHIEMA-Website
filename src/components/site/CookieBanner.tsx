"use client";

import Link from "next/link";
import { useSyncExternalStore, useState } from "react";

const KEY = "archiema-cookies-ok";
const subscribe = () => () => {};

export function CookieBanner({ text, accept, more, href }: { text: string; accept: string; more: string; href: string }) {
  const stored = useSyncExternalStore(
    subscribe,
    () => localStorage.getItem(KEY) === "1",
    () => true, // server: render nothing
  );
  const [dismissed, setDismissed] = useState(false);
  if (stored || dismissed) return null;
  return (
    <div className="fixed inset-x-4 bottom-4 z-50 mx-auto flex max-w-3xl flex-col items-start gap-3 rounded-2xl bg-ink p-5 text-sm text-white shadow-2xl sm:flex-row sm:items-center">
      <p className="flex-1 text-white/80">
        {text}{" "}
        <Link href={href} className="underline underline-offset-2 hover:text-white">
          {more}
        </Link>
      </p>
      <button
        type="button"
        className="btn btn-primary !py-2"
        onClick={() => {
          localStorage.setItem(KEY, "1");
          setDismissed(true);
        }}
      >
        {accept}
      </button>
    </div>
  );
}
