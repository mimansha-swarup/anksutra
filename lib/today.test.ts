import { expect, it } from "vitest";
import { todayInIndia, toIsoDate } from "./today";

it("is already the next day in India at 18:30 UTC", () => {
  expect(toIsoDate(todayInIndia(new Date("2026-12-31T18:29:59Z")))).toBe("2026-12-31");
  expect(toIsoDate(todayInIndia(new Date("2026-12-31T18:30:00Z")))).toBe("2027-01-01");
});

it("defaults to now", () => {
  expect(toIsoDate(todayInIndia())).toMatch(/^\d{4}-\d{2}-\d{2}$/);
});
