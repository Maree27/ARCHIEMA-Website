import Link from "next/link";

export function PageHeader({ title, text, action }: { title: string; text?: string; action?: { href: string; label: string } }) {
  return (
    <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
      <div>
        <h1 className="text-2xl font-extrabold">{title}</h1>
        {text && <p className="mt-1 text-sm text-zinc-500">{text}</p>}
      </div>
      {action && (
        <Link href={action.href} className="rounded-lg bg-archiema px-4 py-2.5 text-sm font-semibold text-white hover:bg-archiema-dark">
          {action.label}
        </Link>
      )}
    </div>
  );
}
