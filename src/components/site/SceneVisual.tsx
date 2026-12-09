import { FeatureIcon } from "./Icons";

/** Placeholder illustration used where the client's photos will go. */
export function SceneVisual({ icon, tone = "archiema", className = "", src }: { icon: string; tone?: "archiema" | "lys"; className?: string; src?: string }) {
  if (src) {
    return (
      <div className={`relative overflow-hidden rounded-3xl bg-sand ${className}`}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={src} alt="" className="absolute inset-0 h-full w-full object-cover" loading="lazy" />
        <div className="absolute inset-x-0 bottom-0 h-1.5 bg-gradient-to-r from-[#13874b] via-white to-[#c7262e]" />
      </div>
    );
  }
  const bg =
    tone === "lys"
      ? "from-lys via-lys-dark to-ink"
      : "from-archiema via-archiema-dark to-ink";
  return (
    <div className={`relative overflow-hidden rounded-3xl bg-gradient-to-br ${bg} ${className}`} aria-hidden>
      <div className="absolute inset-0 opacity-30 [background-image:linear-gradient(rgba(255,255,255,.25)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,.25)_1px,transparent_1px)] [background-size:44px_44px]" />
      <div className="absolute -right-10 -bottom-10 h-56 w-56 rounded-full bg-white/10" />
      <div className="absolute top-8 left-8 h-24 w-24 rounded-2xl bg-white/10" />
      <div className="relative flex h-full items-center justify-center p-10 text-white">
        <FeatureIcon name={icon} className="h-24 w-24 drop-shadow-lg" />
      </div>
    </div>
  );
}
