import "server-only";
import type { Locale } from "./config";
import type { Dictionary } from "./dictionaries/en";

const dictionaries: Record<Locale, () => Promise<Dictionary>> = {
  es: () => import("./dictionaries/es").then((m) => m.default),
  ca: () => import("./dictionaries/ca").then((m) => m.default),
  pt: () => import("./dictionaries/pt").then((m) => m.default),
  it: () => import("./dictionaries/it").then((m) => m.default),
  fr: () => import("./dictionaries/fr").then((m) => m.default),
  en: () => import("./dictionaries/en").then((m) => m.default),
  de: () => import("./dictionaries/de").then((m) => m.default),
  pl: () => import("./dictionaries/pl").then((m) => m.default),
  sl: () => import("./dictionaries/sl").then((m) => m.default),
};

export const getDictionary = (locale: Locale) => dictionaries[locale]();
export type { Dictionary };
export * from "./config";
