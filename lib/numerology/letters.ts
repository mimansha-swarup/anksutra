import type { NumerologySystem } from "./types";

const ROWS: Record<NumerologySystem, Record<number, string>> = {
  chaldean: {
    1: "AIJQY",
    2: "BKR",
    3: "CGLS",
    4: "DMT",
    5: "EHNX",
    6: "UVW",
    7: "OZ",
    8: "FP",
    // Chaldean numerology never assigns 9 to a letter.
  },
  pythagorean: {
    1: "AJS",
    2: "BKT",
    3: "CLU",
    4: "DMV",
    5: "ENW",
    6: "FOX",
    7: "GPY",
    8: "HQZ",
    9: "IR",
  },
};

function toLetterMap(rows: Record<number, string>): Record<string, number> {
  return Object.fromEntries(
    Object.entries(rows).flatMap(([value, letters]) =>
      Array.from(letters, (letter) => [letter, Number(value)]),
    ),
  );
}

export const LETTER_VALUES: Record<NumerologySystem, Record<string, number>> = {
  chaldean: toLetterMap(ROWS.chaldean),
  pythagorean: toLetterMap(ROWS.pythagorean),
};

/** Y is always a consonant here. */
export function isVowel(letter: string): boolean {
  return "AEIOU".includes(letter);
}
