import type { MetadataRoute } from "next";
import { allMeaningPaths } from "@/content/meanings";
import { routing } from "@/i18n/routing";
import { absoluteUrl, languageAlternates } from "@/lib/site";

/** Every page that should be indexed. Reports are left out: they are personal and noindex. */
export default function sitemap(): MetadataRoute.Sitemap {
  return [
    ...routing.locales.map((locale) => ({
      url: absoluteUrl(`/${locale}`),
      alternates: { languages: languageAlternates("") },
    })),
    ...allMeaningPaths().map(({ locale, family, number }) => ({
      url: absoluteUrl(`/${locale}/${family}/${number}`),
    })),
  ];
}
