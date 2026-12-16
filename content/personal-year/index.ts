import { SINGLE_DIGITS, type SingleDigit } from "@/content/meanings/types";
import type { Locale } from "@/i18n/routing";
import { en } from "./en";
import type { PersonalYears } from "./types";

export type { PersonalYearText } from "./types";

/** Languages with finished pages. Add Hindi here once a native reader has checked it. */
const CONTENT: Partial<Record<Locale, PersonalYears>> = { en };

export function getPersonalYear(locale: Locale, number: SingleDigit) {
  return CONTENT[locale]?.[number] ?? null;
}

/** The year's own page, or its place on the overview in languages without one. */
export function personalYearHref(locale: Locale, number: number): string {
  return CONTENT[locale] ? `/${locale}/personal-year/${number}` : `/${locale}/personal-year#year-${number}`;
}

export function allPersonalYearPaths(): { locale: Locale; number: SingleDigit }[] {
  return (Object.keys(CONTENT) as Locale[]).flatMap((locale) => SINGLE_DIGITS.map((number) => ({ locale, number })));
}
