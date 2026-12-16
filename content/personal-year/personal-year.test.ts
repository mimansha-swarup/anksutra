import { describe, expect, test } from "vitest";
import { allPersonalYearPaths, getPersonalYear, personalYearHref } from "./index";

const pages = allPersonalYearPaths().map(({ locale, number }) => ({ number, text: getPersonalYear(locale, number)! }));

describe("Personal Year pages", () => {
  test("there are nine, each with a full text and a description that fits a search result", () => {
    expect(pages.map(({ number }) => number)).toEqual([1, 2, 3, 4, 5, 6, 7, 8, 9]);
    for (const { number, text } of pages) {
      expect(text.description.length, `${number}`).toBeGreaterThanOrEqual(70);
      expect(text.description.length, `${number}`).toBeLessThanOrEqual(155);
      for (const part of [text.intro, text.favours, text.caution]) expect(part.trim().length).toBeGreaterThan(40);
      expect(text.reflect.length).toBeGreaterThan(1);
      expect(text.faq.length).toBeGreaterThan(1);
    }
  });

  test("no sentence or question is reused between pages", () => {
    const all = pages.flatMap(({ text: { faq, reflect, description, ...prose } }) => [
      description,
      ...reflect,
      ...faq.map(({ q }) => q),
      ...[...Object.values(prose), ...faq.map(({ a }) => a)].flatMap((part) => part.split(/(?<=[.?!])\s+/)),
    ]);
    const long = all.filter((sentence) => sentence.length > 25);
    expect(long.filter((sentence, i) => long.indexOf(sentence) !== i)).toEqual([]);
  });

  test("languages without their own pages link to the overview", () => {
    expect(personalYearHref("en", 6)).toBe("/en/personal-year/6");
    expect(personalYearHref("hi", 6)).toBe("/hi/personal-year#year-6");
  });
});
