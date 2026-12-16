import { expect, test } from "vitest";
import { LO_SHU_LAYOUT, LO_SHU_PLANES, loShuGrid, loShuPlanes } from "./lo-shu";

const statuses = (year: number, month: number, day: number) =>
  Object.fromEntries(loShuPlanes(loShuGrid({ year, month, day })).map(({ id, status }) => [id, status]));

test("the planes are the rows, columns and diagonals of the square", () => {
  const [a, b, c] = LO_SHU_LAYOUT;
  const lines = [a, b, c, ...[0, 1, 2].map((i) => [a[i], b[i], c[i]]), [a[0], b[1], c[2]], [a[2], b[1], c[0]]];
  expect(Object.values(LO_SHU_PLANES)).toEqual(lines);
  for (const line of lines) expect(line[0] + line[1] + line[2]).toBe(15);
});

test("15 August 1995 completes the practical, will and silver lines", () => {
  expect(statuses(1995, 8, 15)).toEqual({
    mental: "partial",
    emotional: "partial",
    practical: "complete",
    thought: "partial",
    will: "complete",
    action: "partial",
    golden: "partial",
    silver: "complete",
  });
});

test("says which numbers of a plane are there", () => {
  const mental = loShuPlanes(loShuGrid({ year: 1995, month: 8, day: 15 }))[0];
  expect(mental).toMatchObject({ present: [9, 2], missing: [4] });
});

test("a plane with none of its numbers is empty", () => {
  // Digits 1, 1 and 2 with Moolank 1 and Bhagyank 4: no 3, 5 or 7.
  expect(statuses(2000, 1, 1).emotional).toBe("empty");
});
