import { describe, expect, test } from "vitest";
import { z } from "zod";
import { en } from "./en";
import { allMeaningPaths, COMPATIBLE, getMeaningPage, MEANING_NUMBERS, meaningHref, singleDigit } from "./index";

const sentence = z.string().trim().min(40);
const page = z.strictObject({
  description: z.string().min(70).max(155),
  intro: sentence,
  strengths: sentence,
  challenges: sentence,
  work: sentence,
  faq: z.array(z.strictObject({ q: z.string().endsWith("?"), a: z.string().trim().min(15) })).min(2),
});
const meaning = z.strictObject({
  luckyDays: z.array(z.string().min(1)).min(1),
  luckyColours: z.array(z.string().min(1)).min(1),
  pages: z.strictObject({ "life-path-number": page, moolank: page.optional(), "name-number": page }),
});

const pages = allMeaningPaths().map((path) => ({
  ...path,
  text: getMeaningPage(path.locale, path.family, path.number)!.text,
}));

describe("meaning pages", () => {
  test.each(Object.entries(en))("number %s has everything it needs", (_, content) => {
    meaning.parse(content);
  });

  test("there are 33 in English: 12 Life Path, 9 Moolank and 12 name numbers", () => {
    expect(pages.filter((p) => p.locale === "en")).toHaveLength(33);
  });

  test("no sentence or question is reused between pages", () => {
    const seen = new Map<string, string>();
    for (const { family, number, text } of pages) {
      const { faq, description, ...prose } = text;
      const all = [...Object.values(prose), ...faq.flatMap(({ q, a }) => [q, a])].join(" ");
      const where = `${family}/${number}`;
      const sentences = all.split(/(?<=[.?!])\s+/).filter((s) => s.length > 25);
      for (const part of [description, ...sentences]) {
        expect(seen.get(part) ?? where, part).toBe(where);
        seen.set(part, where);
      }
    }
  });

  test("links exist only for pages that do", () => {
    expect(meaningHref("en", "moolank", 5)).toBe("/en/moolank/5");
    expect(meaningHref("en", "moolank", 11)).toBeUndefined();
    expect(meaningHref("en", "life-path-number", 10)).toBeUndefined();
    expect(meaningHref("hi", "moolank", 5)).toBeUndefined();
  });
});

describe("compatible numbers", () => {
  test("go both ways", () => {
    for (const a of MEANING_NUMBERS.filter((n) => n < 10)) {
      for (const b of COMPATIBLE[a]) expect(COMPATIBLE[b as typeof a], `${b} with ${a}`).toContain(a);
    }
  });

  test("master numbers follow the digit they reduce to", () => {
    expect([11, 22, 33].map((n) => singleDigit(n as 11))).toEqual([2, 4, 6]);
    for (const n of [11, 22, 33] as const) expect(COMPATIBLE[n]).toEqual(COMPATIBLE[singleDigit(n)]);
  });
});
