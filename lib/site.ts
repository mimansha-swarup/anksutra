import { routing, type Locale } from "@/i18n/routing";

/**
 * The address search engines should index, used in canonical links and the sitemap.
 * Change it here once the domain is bought. Until then this is the free test address.
 */
export const SITE_URL = (process.env.SITE_URL ?? "https://anksutra.mimanshaswarup.workers.dev").replace(/\/+$/, "");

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
