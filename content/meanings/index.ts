import { routing, type Locale } from "@/i18n/routing";
import { en } from "./en";
import { FAMILIES, MASTERS, MEANING_NUMBERS, SINGLE_DIGITS, type Family, type MeaningNumber, type Meanings, type PageText } from "./types";

export * from "./types";
export { COMPATIBLE } from "./compatible";

/** Languages with finished meaning pages. Add Hindi here once a native reader has checked it. */
const CONTENT: Partial<Record<Locale, Meanings>> = { en };

export const MEANING_LOCALES = routing.locales.filter((locale) => CONTENT[locale]);

export function familyNumbers(family: Family): readonly MeaningNumber[] {
  // Bhagyank and Moolank are always a single digit. Only name numbers keep 11, 22 and 33.
  return family === "name-number" ? MEANING_NUMBERS : SINGLE_DIGITS;
}

/** The digit a master number reduces to; other numbers are unchanged. */
export function singleDigit(number: MeaningNumber): MeaningNumber {
  return (MASTERS as readonly number[]).includes(number) ? ((number / 11) * 2 as MeaningNumber) : number;
}

export function getMeaningPage(locale: Locale, family: Family, number: MeaningNumber) {
  const meaning = CONTENT[locale]?.[number];
  const text = (meaning?.pages as Partial<Record<Family, PageText>> | undefined)?.[family];
  return meaning && text ? { text, luckyDays: meaning.luckyDays, luckyColours: meaning.luckyColours } : null;
}

/** The page's address, or undefined if it doesn't exist in this language. */
export function meaningHref(locale: Locale, family: Family, number: number): string | undefined {
  const known = familyNumbers(family).find((n) => n === number);
  return known && getMeaningPage(locale, family, known) ? `/${locale}/${family}/${known}` : undefined;
}

export function allMeaningPaths(): { locale: Locale; family: Family; number: MeaningNumber }[] {
  return MEANING_LOCALES.flatMap((locale) =>
    FAMILIES.flatMap((family) => familyNumbers(family).map((number) => ({ locale, family, number }))),
  );
}
