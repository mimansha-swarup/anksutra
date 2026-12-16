import type { MetadataRoute } from "next";
import { allMeaningPaths } from "@/content/meanings";
import { allPersonalYearPaths, personalYearHref } from "@/content/personal-year";
import { routing } from "@/i18n/routing";
import { absoluteUrl, languageAlternates } from "@/lib/site";

/** Every page that should be indexed. Reports are left out: they are personal and noindex. */
export default function sitemap(): MetadataRoute.Sitemap {
  return [
    ...["", "/lo-shu-grid", "/personal-year", "/about-numerology"].flatMap((path) =>
      routing.locales.map((locale) => ({
        url: absoluteUrl(`/${locale}${path}`),
        alternates: { languages: languageAlternates(path) },
      })),
    ),
    ...allPersonalYearPaths().map(({ locale, number }) => ({
      url: absoluteUrl(personalYearHref(locale, number)),
    })),
    ...allMeaningPaths().map(({ locale, family, number }) => ({
      url: absoluteUrl(`/${locale}/${family}/${number}`),
    })),
  ];
}
