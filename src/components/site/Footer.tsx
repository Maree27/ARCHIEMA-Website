import Link from "next/link";
import type { Dictionary, Locale } from "@/lib/i18n";
import { site } from "@/lib/site";
import { navItems } from "./Header";
import { Logo, Tricolore } from "./Logo";

export function Footer({ locale, dict }: { locale: Locale; dict: Dictionary }) {
  const year = new Date().getFullYear();
  return (
    <footer className="bg-ink text-white/70">
      <div className="container-x grid gap-10 py-16 md:grid-cols-2 lg:grid-cols-4">
        <div>
          <Logo light tagline="Adhesives · Sealants · Restoration" />
          <p className="mt-5 max-w-xs text-sm leading-relaxed">{dict.footer.tagline}</p>
          <div className="mt-6 flex gap-2">
            <span className="rounded-full bg-archiema/25 px-3 py-1 text-xs font-bold tracking-widest text-archiema-light">ARCHIEMA</span>
            <span className="rounded-full bg-lys/25 px-3 py-1 text-xs font-bold tracking-widest text-lys-light">LYS</span>
            <Tricolore className="ml-1 h-1 w-10 self-center" />
          </div>
        </div>
        <div>
          <h3 className="eyebrow mb-4 text-white">{dict.footer.navigation}</h3>
          <ul className="space-y-2.5 text-sm">
            {navItems(locale, dict).map((item) => (
              <li key={item.href}>
                <Link href={item.href} className="hover:text-white">
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>
        <div>
          <h3 className="eyebrow mb-4 text-white">{dict.footer.legal}</h3>
          <ul className="space-y-2.5 text-sm">
            <li><Link href={`/${locale}/legal/notice`} className="hover:text-white">{dict.legal.notice}</Link></li>
            <li><Link href={`/${locale}/legal/privacy`} className="hover:text-white">{dict.legal.privacy}</Link></li>
            <li><Link href={`/${locale}/legal/cookies`} className="hover:text-white">{dict.legal.cookies}</Link></li>
          </ul>
        </div>
        <div>
          <h3 className="eyebrow mb-4 text-white">{dict.footer.contact}</h3>
          <address className="space-y-1 text-sm not-italic leading-relaxed">
            {site.address.map((l) => (
              <div key={l}>{l}</div>
            ))}
            <div className="pt-3">
              <a href={`tel:${site.phone.replace(/\s/g, "")}`} className="hover:text-white">{site.phone}</a>
            </div>
            <div>
              <a href={`mailto:${site.email}`} className="hover:text-white">{site.email}</a>
            </div>
          </address>
        </div>
      </div>
      <div className="border-t border-white/10">
        <div className="container-x flex flex-col justify-between gap-2 py-6 text-xs md:flex-row">
          <span>© {year} ARCHIEMA. {dict.footer.rights}</span>
          <span>ARCHIEMA · LYS</span>
        </div>
      </div>
    </footer>
  );
}
