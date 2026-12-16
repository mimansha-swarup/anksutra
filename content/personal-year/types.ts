import type { SingleDigit } from "@/content/meanings/types";

/** Every field is written for its own page, as with the number meanings. */
export type PersonalYearText = {
  /** For search results: up to 155 characters. */
  description: string;
  intro: string;
  /** What the year is said to be good for. */
  favours: string;
  /** What to go easy on. */
  caution: string;
  /** Questions to think over, not predictions. */
  reflect: string[];
  faq: { q: string; a: string }[];
};

export type PersonalYears = Record<SingleDigit, PersonalYearText>;
