import type { ProductLine } from "@/lib/db/schema";

/**
 * Placeholder packaging drawing shown when a product has no photo yet:
 * a cement sack for ARCHIEMA, a paint bucket for LYS.
 */
export function ProductVisual({
  line,
  name,
  code,
  className = "",
}: {
  line: ProductLine;
  name: string;
  code?: string;
  className?: string;
}) {
  const color = line === "lys" ? "#c0272d" : "#1f2427";
  const label = (code || name).slice(0, 14);
  if (line === "lys") {
    return (
      <svg viewBox="0 0 200 200" className={className} role="img" aria-label={name}>
        <ellipse cx="100" cy="178" rx="62" ry="8" fill="#000" opacity="0.08" />
        <path d="M48 52 Q100 20 152 52" fill="none" stroke="#9aa3ad" strokeWidth="4" />
        <path d="M44 56h112l-8 116a8 8 0 0 1-8 7H60a8 8 0 0 1-8-7Z" fill="#fff" stroke="#d7dce1" strokeWidth="2" />
        <rect x="40" y="50" width="120" height="12" rx="4" fill={color} />
        <path d="M50 92h100l-3 46H53Z" fill={color} />
        <text x="100" y="112" textAnchor="middle" fontFamily="Arial, sans-serif" fontWeight="800" fontSize="15" fill="#fff" letterSpacing="2">LYS</text>
        <text x="100" y="129" textAnchor="middle" fontFamily="Arial, sans-serif" fontWeight="600" fontSize="9" fill="#fff">{label}</text>
        <circle cx="70" cy="155" r="5" fill={color} opacity="0.35" />
        <circle cx="84" cy="155" r="5" fill={color} opacity="0.55" />
        <circle cx="98" cy="155" r="5" fill={color} opacity="0.8" />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 200 200" className={className} role="img" aria-label={name}>
      <ellipse cx="100" cy="180" rx="66" ry="8" fill="#000" opacity="0.08" />
      <path d="M46 30q54-10 108 0l6 140q-60 12-120 0Z" fill="#fbfaf8" stroke="#ddd6cc" strokeWidth="2" />
      <path d="M46 30q54-10 108 0l1 14q-55-9-110 0Z" fill="#e9e3da" />
      <path d="M44 64h112v58H44Z" fill={color} />
      <rect x="44" y="122" width="38" height="5" fill="#13874b" />
      <rect x="118" y="122" width="38" height="5" fill="#c7262e" />
      <text x="100" y="88" textAnchor="middle" fontFamily="Arial, sans-serif" fontWeight="800" fontSize="13" fill="#fff" letterSpacing="2">ARCHIEMA</text>
      <text x="100" y="108" textAnchor="middle" fontFamily="Arial, sans-serif" fontWeight="600" fontSize="10" fill="#fff">{label}</text>
      <text x="100" y="155" textAnchor="middle" fontFamily="Arial, sans-serif" fontWeight="700" fontSize="11" fill="#6b6f76">25 kg</text>
    </svg>
  );
}
