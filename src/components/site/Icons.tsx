type P = { className?: string };
const base = "none";

export const ArrowRight = ({ className = "h-4 w-4" }: P) => (
  <svg className={className} viewBox="0 0 24 24" fill={base} stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" aria-hidden>
    <path d="M5 12h14M13 6l6 6-6 6" />
  </svg>
);
export const Download = ({ className = "h-4 w-4" }: P) => (
  <svg className={className} viewBox="0 0 24 24" fill={base} stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" aria-hidden>
    <path d="M12 3v12m0 0-5-5m5 5 5-5M4 19h16" />
  </svg>
);
export const FileIcon = ({ className = "h-5 w-5" }: P) => (
  <svg className={className} viewBox="0 0 24 24" fill={base} stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" aria-hidden>
    <path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8l-5-5Z" />
    <path d="M14 3v5h5M9 13h6M9 17h4" />
  </svg>
);
export const Check = ({ className = "h-4 w-4" }: P) => (
  <svg className={className} viewBox="0 0 24 24" fill={base} stroke="currentColor" strokeWidth={2.4} strokeLinecap="round" strokeLinejoin="round" aria-hidden>
    <path d="m5 12 5 5L20 7" />
  </svg>
);
export const Globe = ({ className = "h-4 w-4" }: P) => (
  <svg className={className} viewBox="0 0 24 24" fill={base} stroke="currentColor" strokeWidth={1.8} aria-hidden>
    <circle cx="12" cy="12" r="9" />
    <path d="M3 12h18M12 3c2.5 2.6 3.8 5.6 3.8 9s-1.3 6.4-3.8 9c-2.5-2.6-3.8-5.6-3.8-9S9.5 5.6 12 3Z" />
  </svg>
);
export const Menu = ({ className = "h-6 w-6" }: P) => (
  <svg className={className} viewBox="0 0 24 24" fill={base} stroke="currentColor" strokeWidth={2} strokeLinecap="round" aria-hidden>
    <path d="M4 7h16M4 12h16M4 17h16" />
  </svg>
);
export const Close = ({ className = "h-6 w-6" }: P) => (
  <svg className={className} viewBox="0 0 24 24" fill={base} stroke="currentColor" strokeWidth={2} strokeLinecap="round" aria-hidden>
    <path d="M6 6l12 12M18 6 6 18" />
  </svg>
);

// Feature icons for pillars / applications
const paths: Record<string, React.ReactNode> = {
  shield: <path d="M12 3 4 6v6c0 4.4 3.4 8.3 8 9 4.6-.7 8-4.6 8-9V6l-8-3Zm-3 9 2 2 4-4" />,
  support: <path d="M4 14v-2a8 8 0 0 1 16 0v2M4 14a2 2 0 0 0 2 2h1v-5H6a2 2 0 0 0-2 2v1Zm16 0a2 2 0 0 1-2 2h-1v-5h1a2 2 0 0 1 2 2v1Zm-3 2v1a3 3 0 0 1-3 3h-2" />,
  layers: <path d="m12 3 9 5-9 5-9-5 9-5Zm-9 9 9 5 9-5M3 16l9 5 9-5" />,
  leaf: <path d="M5 19c0-8 5-14 15-15-1 10-7 15-15 15Zm0 0 8-8" />,
  tiles: <path d="M4 4h7v7H4zM13 4h7v7h-7zM4 13h7v7H4zM13 13h7v7h-7z" />,
  repair: <path d="M14 7 7 14l3 3 7-7m-3-3 2-2 3 3-2 2m-10 4-3 5 5-3" />,
  facade: <path d="M4 21V5l8-2 8 2v16M8 9h2M14 9h2M8 13h2M14 13h2M10 21v-4h4v4" />,
  drop: <path d="M12 3s6 6.5 6 11a6 6 0 0 1-12 0c0-4.5 6-11 6-11Z" />,
  factory: <path d="M3 21V10l6 4V10l6 4V6h6v15H3Zm4-4h2m4 0h2" />,
  brush: <path d="M18 3 9 12l3 3 9-9-3-3ZM9 12c-3 0-5 2-5 5 0 1.5-1 3-1 3s4 0 6-2c1.5-1.5 2-3 2-3" />,
};

export function FeatureIcon({ name, className = "h-6 w-6" }: P & { name: keyof typeof paths | string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.7} strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      {paths[name] ?? paths.layers}
    </svg>
  );
}
export const applicationIcons = ["tiles", "repair", "facade", "drop", "factory", "brush"];
