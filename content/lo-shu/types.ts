import type { LoShuPlaneId } from "@/lib/numerology";

/** How a digit is read by the number of times it appears. */
export const READING_KEYS = ["none", "one", "two", "three", "many"] as const;
export type ReadingKey = (typeof READING_KEYS)[number];

export type DigitContent = { theme: string; readings: Record<ReadingKey, string> };

export type PlaneContent = {
  name: string;
  about: string;
  complete: string;
  empty: string;
};

export type LoShuContent = {
  digits: Record<1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9, DigitContent>;
  planes: Record<LoShuPlaneId, PlaneContent>;
};

export function readingKey(count: number): ReadingKey {
  return READING_KEYS[Math.min(count, 4)];
}
