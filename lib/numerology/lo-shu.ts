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

/** The eight lines of three in the square, in the order they are read. */
export const LO_SHU_PLANES = {
  mental: [4, 9, 2],
  emotional: [3, 5, 7],
  practical: [8, 1, 6],
  thought: [4, 3, 8],
  will: [9, 5, 1],
  action: [2, 7, 6],
  golden: [4, 5, 6],
  silver: [2, 5, 8],
} as const;

export type LoShuPlaneId = keyof typeof LO_SHU_PLANES;

export type LoShuPlane = {
  id: LoShuPlaneId;
  digits: readonly number[];
  present: number[];
  missing: number[];
  status: "complete" | "partial" | "empty";
};

export function loShuPlanes(grid: LoShuGrid): LoShuPlane[] {
  return (Object.keys(LO_SHU_PLANES) as LoShuPlaneId[]).map((id) => {
    const digits: readonly number[] = LO_SHU_PLANES[id];
    const missing = digits.filter((digit) => grid.missing.includes(digit));
    const present = digits.filter((digit) => !grid.missing.includes(digit));
    return {
      id,
      digits,
      present,
      missing,
      status: !missing.length ? "complete" : !present.length ? "empty" : "partial",
    };
  });
}
