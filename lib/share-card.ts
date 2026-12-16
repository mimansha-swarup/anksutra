import { MEANING_NUMBERS, type MeaningNumber } from "@/content/meanings/types";

export const CARD_TYPES = ["story", "og"] as const;
export const CARD_THEMES = ["gold", "rose", "teal"] as const;
export const THEME_COLORS: Record<CardTheme, string> = {
  gold: "#f2b544",
  rose: "#f59bb0",
  teal: "#6fe0d2",
};
export const CARD_SIZES: Record<CardType, { width: number; height: number; numberSize: number }> = {
  story: { width: 1080, height: 1920, numberSize: 420 },
  og: { width: 1200, height: 630, numberSize: 270 },
};

export type CardType = (typeof CARD_TYPES)[number];
export type CardTheme = (typeof CARD_THEMES)[number];

/** Values as they arrive in the address: always text, or null when missing. */
export type RawCardInput = {
  name: string | null;
  number: string | null;
  theme: string | null;
};

/** Values that have been checked and are safe to draw on a card. */
export type CardInput = {
  name: string;
  number: MeaningNumber;
  theme: CardTheme;
};

export type CardInputResult =
  | ({ ok: true } & CardInput)
  | { ok: false; error: string };

export function isCardType(value: string): value is CardType {
  return (CARD_TYPES as readonly string[]).includes(value);
}
export function isCardNumber(value: number): value is MeaningNumber {
  return (MEANING_NUMBERS as readonly number[]).includes(value);
}
export function isCardTheme(value: string): value is CardTheme {
  return (CARD_THEMES as readonly string[]).includes(value);
}

export function parseCardInput(input: RawCardInput): CardInputResult {
  const name = input.name?.trim().split(/\s+/)[0].slice(0, 20);
  const number = Number(input.number);
  const theme = input.theme && isCardTheme(input.theme) ? input.theme : "gold";
  if (!name) {
    return { ok: false, error: "no name provided" };
  }
  if (!isCardNumber(number)) {
    return { ok: false, error: "number not in range" };
  }

  return { ok: true, name, number, theme };
}
