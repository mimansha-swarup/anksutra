import { LETTER_VALUES, isVowel } from "./letters";
import { sumAndReduce, sumTerms } from "./reduce";
import { hasDevanagari, transliterateDevanagari } from "./transliterate";
import type { NumberResult, NumerologySystem } from "./types";

export const MAX_NAME_LENGTH = 100;

/** Latin letters that Unicode does not split into a base letter and an accent. */
const SPECIAL_LETTERS: Record<string, string> = {
  Æ: "AE", Œ: "OE", Ø: "O", Ł: "L", Đ: "D", Ð: "D", Þ: "TH", ẞ: "SS", İ: "I",
};

export type NameError = "empty" | "tooLong" | "unsupportedScript";

export type ParsedName =
  | {
      ok: true;
      /** The name in Latin letters, with spaces kept, e.g. "Ram Sharma". */
      latin: string;
      /** Only A–Z, ready to add up. */
      letters: string;
      /** True when the name was typed in Devanagari and converted. */
      transliterated: boolean;
    }
  | { ok: false; error: NameError };

export function parseName(input: string): ParsedName {
  const trimmed = input.trim().replace(/\s+/g, " ");
  if (!trimmed) return { ok: false, error: "empty" };
  if (trimmed.length > MAX_NAME_LENGTH) return { ok: false, error: "tooLong" };

  const transliterated = hasDevanagari(trimmed);
  const latin = transliterated ? titleCase(transliterateDevanagari(trimmed)) : trimmed;

  const plain = latin
    .toUpperCase()
    .replace(/[ÆŒØŁĐÐÞẞİ]/g, (letter) => SPECIAL_LETTERS[letter])
    .normalize("NFD")
    .replace(/\p{M}/gu, "");
  const letters = plain.replace(/[^A-Z]/g, "");

  // Leaving out letters we can't read would give a confident wrong answer.
  if (/\p{L}/u.test(plain.replace(/[A-Z]/g, ""))) return { ok: false, error: "unsupportedScript" };
  if (!letters) return { ok: false, error: "empty" };
  return { ok: true, latin, letters, transliterated };
}

function titleCase(text: string): string {
  return text.replace(/\p{L}+/gu, (word) => word[0].toUpperCase() + word.slice(1));
}

function lettersResult(letters: string, system: NumerologySystem): NumberResult | null {
  if (!letters) return null;
  const terms = Array.from(letters, (label) => ({ label, value: LETTER_VALUES[system][label] }));
  return sumAndReduce({ kind: "letters", terms, total: sumTerms(terms) }, { keepMasters: true });
}

/** All three take the `letters` of a parsed name. They return null if there is nothing to add. */
export function nameNumber(letters: string, system: NumerologySystem): NumberResult | null {
  return lettersResult(letters, system);
}

export function soulUrge(letters: string, system: NumerologySystem): NumberResult | null {
  return lettersResult(Array.from(letters).filter(isVowel).join(""), system);
}

export function personality(letters: string, system: NumerologySystem): NumberResult | null {
  return lettersResult(Array.from(letters).filter((letter) => !isVowel(letter)).join(""), system);
}
