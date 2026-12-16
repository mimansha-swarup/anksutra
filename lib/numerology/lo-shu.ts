import { bhagyank, dateDigits, moolank } from "./date";
import type { CalendarDate } from "./types";

/** The Lo Shu square: every row, column and diagonal adds up to 15. */
export const LO_SHU_LAYOUT = [
  [4, 9, 2],
  [3, 5, 7],
  [8, 1, 6],
] as const;

export type LoShuCell = { digit: number; count: number };

export type LoShuGrid = {
  rows: LoShuCell[][];
  /** Digits 1–9 that do not appear, in order. */
  missing: number[];
};

export function loShuGrid(date: CalendarDate): LoShuGrid {
  const digits = [...Array.from(dateDigits(date), Number), moolank(date).value, bhagyank(date).value];
  const count = (digit: number) => digits.filter((d) => d === digit).length;
  return {
    rows: LO_SHU_LAYOUT.map((row) => row.map((digit) => ({ digit, count: count(digit) }))),
    missing: [1, 2, 3, 4, 5, 6, 7, 8, 9].filter((digit) => count(digit) === 0),
  };
}
