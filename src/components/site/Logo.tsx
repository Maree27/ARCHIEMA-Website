// Vector redraw of the ARCHIEMA mark (tricolour flask with molecule) taken from the packaging.
// Replace with the official vector logo file when the client provides it.
export function LogoMark({ className = "h-10 w-9", light = false }: { className?: string; light?: boolean }) {
  const outline = light ? "#ffffff" : "#15191c";
  return (
    <svg viewBox="0 0 48 56" className={className} aria-hidden>
      <defs>
        <linearGradient id="archiema-tricolore" x1="0" x2="1" y1="0" y2="0">
          <stop offset="0" stopColor="#13874b" />
          <stop offset="0.42" stopColor="#13874b" />
          <stop offset="0.42" stopColor="#ffffff" />
          <stop offset="0.58" stopColor="#ffffff" />
          <stop offset="0.58" stopColor="#c7262e" />
          <stop offset="1" stopColor="#c7262e" />
        </linearGradient>
      </defs>
      <path
        d="M17 3h14M19 3v15L6 42a7 7 0 0 0 6 11h24a7 7 0 0 0 6-11L29 18V3"
        fill="none"
        stroke={outline}
        strokeWidth="7"
        strokeLinejoin="round"
        strokeLinecap="round"
      />
      <path
        d="M17 3h14M19 3v15L6 42a7 7 0 0 0 6 11h24a7 7 0 0 0 6-11L29 18V3"
        fill="none"
        stroke="url(#archiema-tricolore)"
        strokeWidth="4"
        strokeLinejoin="round"
        strokeLinecap="round"
      />
      <g stroke={outline} strokeWidth="1.4" fill="none">
        <path d="M20 33l4-2.3 4 2.3v4.6l-4 2.3-4-2.3z" />
        <path d="M28 33l5-3M20 37.6l-5 3M24 40l0 5" />
      </g>
      <circle cx="33.5" cy="29.7" r="2.2" fill="#c7262e" />
      <circle cx="14.5" cy="40.9" r="2.2" fill="#13874b" />
      <circle cx="24" cy="45.5" r="1.8" fill={outline} />
    </svg>
  );
}

export function Logo({ light = false, className = "", tagline }: { light?: boolean; className?: string; tagline?: string }) {
  return (
    <span className={`inline-flex items-center gap-2 ${className}`}>
      <LogoMark light={light} />
      <span className="flex flex-col leading-none">
        <span className={`font-[family-name:var(--font-display)] text-[1.55rem] font-extrabold tracking-[0.02em] ${light ? "text-white" : "text-ink"}`}>
          ARCHIEMA
        </span>
        {tagline && <span className={`mt-1 text-[0.62rem] font-medium tracking-wide ${light ? "text-white/60" : "text-muted"}`}>{tagline}</span>}
      </span>
    </span>
  );
}

/** Thin green-white-red stripe, as used on the packaging and catalogue. */
export function Tricolore({ className = "h-1 w-16" }: { className?: string }) {
  return (
    <span className={`inline-flex overflow-hidden rounded-full ${className}`} aria-hidden>
      <span className="flex-1 bg-[#13874b]" />
      <span className="flex-1 bg-white" />
      <span className="flex-1 bg-[#c7262e]" />
    </span>
  );
}
