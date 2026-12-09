import { Tricolore } from "./Logo";

export function PageHero({ eyebrow, title, intro }: { eyebrow?: string; title: string; intro?: string }) {
  return (
    <section className="bg-tiles relative overflow-hidden text-white">
      <div className="container-x py-20 md:py-28">
        <Tricolore className="mb-6 h-1 w-14" />
        {eyebrow && <div className="eyebrow mb-4 text-white/70">{eyebrow}</div>}
        <h1 className="max-w-3xl text-4xl font-extrabold leading-tight md:text-5xl">{title}</h1>
        {intro && <p className="mt-5 max-w-2xl text-lg text-white/70">{intro}</p>}
      </div>
    </section>
  );
}

export function SectionTitle({ eyebrow, title, text, center = false }: { eyebrow?: string; title: string; text?: string; center?: boolean }) {
  return (
    <div className={center ? "mx-auto max-w-2xl text-center" : "max-w-2xl"}>
      {eyebrow && <div className="eyebrow mb-3 text-archiema">{eyebrow}</div>}
      <h2 className="text-3xl font-extrabold leading-tight md:text-4xl">{title}</h2>
      {text && <p className="mt-4 text-lg text-muted">{text}</p>}
    </div>
  );
}
