import { defineRouting } from "next-intl/routing";

export const routing = defineRouting({
  locales: ["en", "hi"],
  defaultLocale: "en",
  localePrefix: "always",
  // A Set-Cookie header would stop pages being cached at the edge.
  localeCookie: false,
  // This Link header repeats the full URL, which on /report includes personal data.
  alternateLinks: false,
});

export type Locale = (typeof routing.locales)[number];
