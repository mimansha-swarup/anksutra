import { expect, test } from "vitest";
import { getLoShuContent, readingKey } from "./index";

test("a digit is read by how often it appears", () => {
  expect([0, 1, 2, 3, 4, 7].map(readingKey)).toEqual(["none", "one", "two", "three", "many", "many"]);
});

test.each(["en", "hi"] as const)("every %s reading is written, and none is repeated", (locale) => {
  const { digits, planes } = getLoShuContent(locale);
  const texts = [
    ...Object.values(digits).flatMap(({ theme, readings }) => [theme, ...Object.values(readings)]),
    ...Object.values(planes).flatMap((plane) => Object.values(plane)),
  ];
  expect(texts).toHaveLength(9 * 6 + 8 * 4);
  expect(texts.every((text) => text.trim().length > 5)).toBe(true);
  expect(new Set(texts).size).toBe(texts.length);
});
