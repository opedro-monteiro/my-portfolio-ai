import type { Metadata } from "next";
import { routing } from "@/i18n/routing";

/** Production origin; relative metadata URLs resolve against it. */
export const SITE_URL = "https://monteirodev.com";

const HREFLANG: Record<(typeof routing.locales)[number], string> = {
  en: "en",
  "pt-br": "pt-BR",
};

/** Canonical URL for the current locale plus hreflang links to every translation of `path`. */
export function localeAlternates(locale: string, path = ""): Metadata["alternates"] {
  const languages: Record<string, string> = { "x-default": `/${routing.defaultLocale}${path}` };
  for (const l of routing.locales) languages[HREFLANG[l]] = `/${l}${path}`;
  return { canonical: `/${locale}${path}`, languages };
}
