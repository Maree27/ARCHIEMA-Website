// GUESS: text-based placeholder logo. Replace with the client's real logo (SVG) when available.
export function Logo({ light = false, className = "" }: { light?: boolean; className?: string }) {
  return (
    <span className={`inline-flex items-center gap-2.5 ${className}`}>
      <svg viewBox="0 0 40 40" className="h-9 w-9" aria-hidden>
        <rect x="2" y="2" width="17" height="17" rx="2" fill="#c8552b" />
        <rect x="21" y="2" width="17" height="17" rx="2" fill={light ? "#ffffff" : "#14161a"} opacity={light ? 0.9 : 1} />
        <rect x="2" y="21" width="17" height="17" rx="2" fill={light ? "#ffffff" : "#14161a"} opacity={light ? 0.9 : 1} />
        <rect x="21" y="21" width="17" height="17" rx="2" fill="#1f6fb5" />
      </svg>
      <span className={`font-[family-name:var(--font-display)] text-xl font-extrabold tracking-[0.12em] ${light ? "text-white" : "text-ink"}`}>
        ARCHIEMA
      </span>
    </span>
  );
}
