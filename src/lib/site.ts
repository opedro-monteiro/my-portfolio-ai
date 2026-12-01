import type { Metadata } from "next";
import { routing } from "@/i18n/routing";

/** Production origin; relative metadata URLs resolve against it. */
export const SITE_URL = "https://monteirodev.com";

/** App name shown in the browser tab, social previews and the web manifest. */
export const SITE_NAME = "Pedro Monteiro - Portfolio";

/** Open Graph locale tag per route locale. */
export const OG_LOCALE: Record<(typeof routing.locales)[number], string> = {
  en: "en_US",
  "pt-br": "pt_BR",
};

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
