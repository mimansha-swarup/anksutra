import { describe, expect, test } from "vitest";
import { bhagyankFacts, exampleBirthDate, exampleNames, loShuFacts, moolankDays } from "./number-facts";

const DIGITS = [1, 2, 3, 4, 5, 6, 7, 8, 9];

describe("bhagyankFacts", () => {
  test("shares add up to 100%", () => {
    expect(DIGITS.reduce((sum, n) => sum + bhagyankFacts(n).percent, 0)).toBeCloseTo(100);
  });

  // The written pages list these.
  test("totals that pass through 11, 22 and 33 go on to 2, 4 and 6", () => {
    expect(bhagyankFacts(2).totals).toEqual([11, 20, 29, 38, 47]);
    expect(bhagyankFacts(4).totals).toEqual([4, 13, 22, 31, 40]);
    expect(bhagyankFacts(6).totals).toEqual([6, 15, 24, 33, 42]);
  });

  test("rejects a number that is never a Bhagyank", () => {
    expect(() => bhagyankFacts(11)).toThrow(RangeError);
  });
});

test("every Bhagyank has an example date that gives it", () => {
  for (const n of DIGITS) expect(exampleBirthDate(n).result.value).toBe(n);
  expect(() => exampleBirthDate(11)).toThrow(RangeError);
});

test("moolankDays lists the birth days", () => {
  expect(moolankDays(5)).toEqual([5, 14, 23]);
  expect(moolankDays(2)).toEqual([2, 11, 20, 29]);
});

test("every name number has example names", () => {
  for (const n of [...DIGITS, 11, 22, 33]) expect(exampleNames(n).length, `${n}`).toBeGreaterThan(1);
  expect(exampleNames(33)[0]).toEqual({ name: "Rahul Sharma", total: 33 });
});

test("the Lo Shu facts match what the page says", () => {
  const { planePercent, fullGrids } = loShuFacts();
  // The page names these two dates.
  expect(fullGrids).toEqual([
    { year: 1973, month: 4, day: 26 },
    { year: 1974, month: 3, day: 26 },
  ]);
  const byShare = Object.entries(planePercent).sort(([, a], [, b]) => b - a);
  expect(byShare[0][0]).toBe("will");
  expect(byShare.at(-1)![0]).toBe("thought");
  expect(Math.round(planePercent.will)).toBe(37);
});
