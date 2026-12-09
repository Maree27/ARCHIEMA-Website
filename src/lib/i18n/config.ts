// The same nine languages as the reference site.
export const locales = ["es", "ca", "pt", "it", "fr", "en", "de", "pl", "sl"] as const;
export type Locale = (typeof locales)[number];

// GUESS: English is the default and the fallback for any text the client
// has not translated yet. Change it here if the main market is different.
export const defaultLocale: Locale = "en";

export const localeNames: Record<Locale, string> = {
  es: "Español",
  ca: "Català",
  pt: "Português",
  it: "Italiano",
  fr: "Français",
  en: "English",
  de: "Deutsch",
  pl: "Polski",
  sl: "Slovenščina",
};

export function isLocale(value: string | undefined | null): value is Locale {
  return !!value && (locales as readonly string[]).includes(value);
}

export type Localized<T> = Partial<Record<Locale, T>>;

const isFilled = (v: unknown) =>
  v !== undefined &&
  v !== null &&
  !(typeof v === "string" && v.trim() === "") &&
  !(Array.isArray(v) && v.length === 0);

/**
 * Pick the text for a locale. Missing languages fall back to the default locale
 * (then to any filled-in language). For objects, each empty field falls back on its own,
 * so a product translated only partly still shows complete information.
 */
export function pick<T>(value: Localized<T> | null | undefined, locale: Locale): T | undefined {
  if (!value) return undefined;
  const fallback = isFilled(value[defaultLocale])
    ? value[defaultLocale]
    : locales.map((l) => value[l]).find(isFilled);
  const own = value[locale];
  if (!isFilled(own)) return fallback;
  if (own && typeof own === "object" && !Array.isArray(own) && fallback && typeof fallback === "object") {
    const merged = { ...fallback } as Record<string, unknown>;
    for (const [k, v] of Object.entries(own)) if (isFilled(v)) merged[k] = v;
    return merged as T;
  }
  return own;
}
