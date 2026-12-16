import { describe, expect, test } from "vitest";
import { exampleBirthDate, exampleNames, lifePathFacts, moolankDays } from "./number-facts";

const ALL = [1, 2, 3, 4, 5, 6, 7, 8, 9, 11, 22, 33];

describe("lifePathFacts", () => {
  test("shares add up to 100%", () => {
    expect(ALL.reduce((sum, n) => sum + lifePathFacts(n).percent, 0)).toBeCloseTo(100);
  });

  // The written pages rely on these.
  test("2, 22 and 33 each have a single total, and 2 is the rarest", () => {
    expect(lifePathFacts(2).totals).toEqual([20]);
    expect(lifePathFacts(22).totals).toEqual([22]);
    expect(lifePathFacts(33).totals).toEqual([33]);
    expect(lifePathFacts(11).totals).toEqual([11, 29, 38, 47]);
    expect(Math.min(...ALL.map((n) => lifePathFacts(n).percent))).toBe(lifePathFacts(2).percent);
  });

  test("rejects a number that is never a Life Path", () => {
    expect(() => lifePathFacts(10)).toThrow(RangeError);
  });
});

test("every Life Path has an example date that gives it", () => {
  for (const n of ALL) expect(exampleBirthDate(n).result.value).toBe(n);
  expect(() => exampleBirthDate(10)).toThrow(RangeError);
});

test("moolankDays lists the birth days", () => {
  expect(moolankDays(5)).toEqual([5, 14, 23]);
  expect(moolankDays(2)).toEqual([2, 11, 20, 29]);
});

test("every name number has example names", () => {
  for (const n of ALL) expect(exampleNames(n).length, `${n}`).toBeGreaterThan(1);
  expect(exampleNames(33)[0]).toEqual({ name: "Rahul Sharma", total: 33 });
});
