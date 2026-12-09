import Link from "next/link";
import type { Dictionary, Locale } from "@/lib/i18n";
import { LanguageSwitcher } from "./LanguageSwitcher";
import { Logo } from "./Logo";
import { MobileNav } from "./MobileNav";
import { NavLinks } from "./NavLinks";

export function navItems(locale: Locale, dict: Dictionary) {
  return [
    { href: `/${locale}/products`, label: dict.nav.products },
    { href: `/${locale}/applications`, label: dict.nav.applications },
    { href: `/${locale}/clients`, label: dict.nav.clients },
    { href: `/${locale}/downloads`, label: dict.nav.downloads },
    { href: `/${locale}/company`, label: dict.nav.company },
    { href: `/${locale}/contact`, label: dict.nav.contact },
  ];
}

export function Header({ locale, dict }: { locale: Locale; dict: Dictionary }) {
  const items = navItems(locale, dict);
  return (
    <header className="sticky top-0 z-40 border-b border-black/5 bg-white/90 backdrop-blur-md">
      <div className="container-x flex h-18 items-center justify-between gap-6 py-3">
        <Link href={`/${locale}`} aria-label="ARCHIEMA">
          <Logo />
        </Link>
        <NavLinks items={items} />
        <div className="flex items-center gap-1">
          <LanguageSwitcher locale={locale} label={dict.common.language} />
          <Link href={`/${locale}/contact`} className="btn btn-primary ml-2 hidden !py-2.5 text-sm md:inline-flex">
            {dict.common.requestQuote}
          </Link>
          <MobileNav items={items} label={dict.nav.menu} />
        </div>
      </div>
    </header>
  );
}
