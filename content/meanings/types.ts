export const SINGLE_DIGITS = [1, 2, 3, 4, 5, 6, 7, 8, 9] as const;
export const MASTERS = [11, 22, 33] as const;
export const MEANING_NUMBERS = [...SINGLE_DIGITS, ...MASTERS] as const;

export type SingleDigit = (typeof SINGLE_DIGITS)[number];
export type MeaningNumber = (typeof MEANING_NUMBERS)[number];

/** The kinds of page, named as they appear in the address. */
export const FAMILIES = ["life-path-number", "moolank", "name-number"] as const;
export type Family = (typeof FAMILIES)[number];

/**
 * One page. Every field is written for that page alone: the same text under two addresses
 * would make them near-duplicates, which search engines rank badly.
 */
export type PageText = {
  /** For search results: up to 155 characters. */
  description: string;
  intro: string;
  strengths: string;
  challenges: string;
  work: string;
  faq: { q: string; a: string }[];
};

export type NumberMeaning<N extends MeaningNumber = MeaningNumber> = {
  luckyDays: string[];
  luckyColours: string[];
  pages: Record<N extends SingleDigit ? Family : Exclude<Family, "moolank">, PageText>;
};

/** Leaving out a number, or one of its pages, fails the type check. */
export type Meanings = { [N in MeaningNumber]: NumberMeaning<N> };
