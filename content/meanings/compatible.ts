import type { MeaningNumber } from "./types";

/**
 * Numbers said to get on, after the groups in Cheiro's Chaldean system: 1, 2, 4 and 7 together,
 * 3, 6 and 9 together, 4 with 8, and 5 with everyone. Always two-way.
 * Master numbers use the digit they reduce to.
 */
export const COMPATIBLE: Record<MeaningNumber, number[]> = {
  1: [2, 4, 5, 7],
  2: [1, 4, 5, 7],
  3: [5, 6, 9],
  4: [1, 2, 5, 7, 8],
  5: [1, 2, 3, 4, 6, 7, 8, 9],
  6: [3, 5, 9],
  7: [1, 2, 4, 5],
  8: [4, 5],
  9: [3, 5, 6],
  11: [1, 4, 5, 7],
  22: [1, 2, 5, 7, 8],
  33: [3, 5, 9],
};
