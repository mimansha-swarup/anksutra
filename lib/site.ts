import { routing, type Locale } from "@/i18n/routing";

/**
 * The address search engines should index. Set SITE_URL when building if the domain changes.
 * anksutra.com still has to be bought, so check this before launch.
 */
export const SITE_URL = (process.env.SITE_URL ?? "https://anksutra.com").replace(/\/+$/, "");

export function absoluteUrl(path: string): string {
  return `${SITE_URL}${path}`;
}

/** hreflang links for a page that exists in every language. `path` is what follows the language. */
export function languageAlternates(path: string): Record<string, string> {
  const url = (locale: Locale) => absoluteUrl(`/${locale}${path}`);
  return {
    ...Object.fromEntries(routing.locales.map((locale) => [`${locale}-IN`, url(locale)])),
    "x-default": url(routing.defaultLocale),
  };
}
