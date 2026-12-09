import "server-only";
import { notFound } from "next/navigation";
import { getDictionary, isLocale, type Locale } from "./i18n";

/** Resolve and validate the [lang] route param, and load its dictionary. */
export async function loadLocale(params: Promise<{ lang: string }>) {
  const { lang } = await params;
  if (!isLocale(lang)) notFound();
  const locale: Locale = lang;
  return { locale, dict: await getDictionary(locale) };
}
