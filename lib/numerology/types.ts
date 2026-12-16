export type NumerologySystem = "chaldean" | "pythagorean";

/** One number being added, with the character it came from ("R" → 2, "8" → 8). */
export type Term = { label: string; value: number };

/** One line of working: the terms and what they add up to. */
export type Step = {
  kind: "letters" | "digits";
  terms: Term[];
  total: number;
};

export type NumberResult = {
  /** The final number: 1–9, or 11, 22, 33 where master numbers are kept. */
  value: number;
  /** The number before any reduction, e.g. 38 for a birth date that sums to 38. */
  compound: number;
  /** The working, in order. The last step's total is always `value`. */
  steps: Step[];
};

/** A calendar date. `month` is 1–12. */
export type CalendarDate = { year: number; month: number; day: number };
