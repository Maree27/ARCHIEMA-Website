import type { Metadata } from "next";
import { Inter, Manrope } from "next/font/google";
import { CookieBanner } from "@/components/site/CookieBanner";
import { Footer } from "@/components/site/Footer";
import { Header } from "@/components/site/Header";
import { locales } from "@/lib/i18n";
import { loadLocale } from "@/lib/page";
import { site } from "@/lib/site";
import "../globals.css";

const inter = Inter({ variable: "--font-inter", subsets: ["latin", "latin-ext"] });
const manrope = Manrope({ variable: "--font-manrope", subsets: ["latin", "latin-ext"] });

// Content comes from the database and is edited in the admin panel,
// so pages are rendered on each request.
export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: LayoutProps<"/[lang]">): Promise<Metadata> {
  const { locale, dict } = await loadLocale(params);
  return {
    metadataBase: new URL(site.url),
    title: { default: dict.meta.title, template: `%s | ARCHIEMA` },
    description: dict.meta.description,
    alternates: {
      canonical: `/${locale}`,
      languages: Object.fromEntries(locales.map((l) => [l, `/${l}`])),
    },
    openGraph: { siteName: "ARCHIEMA", locale, type: "website" },
  };
}

export default async function SiteLayout({ children, params }: LayoutProps<"/[lang]">) {
  const { locale, dict } = await loadLocale(params);
  return (
    <html lang={locale} className={`${inter.variable} ${manrope.variable}`}>
      <body className="flex min-h-screen flex-col">
        <Header locale={locale} dict={dict} />
        <main className="flex-1">{children}</main>
        <Footer locale={locale} dict={dict} />
        <CookieBanner text={dict.cookie.text} accept={dict.cookie.accept} more={dict.cookie.more} href={`/${locale}/legal/cookies`} />
      </body>
    </html>
  );
}
