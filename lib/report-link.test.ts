import { expect, test } from "vitest";
import { parseReport, reportHref } from "./report-link";

const input = { name: "आरव Sharma & Co", birthDate: "1995-08-15", system: "pythagorean" } as const;

test("an address reads back as the same details", () => {
  for (const seen of [true, false]) {
    const [path, details] = reportHref("hi", input, { seen }).split("#");
    expect(path).toBe("/hi/report");
    expect(parseReport(details)).toEqual({ ...input, seen });
  }
});

test("the details are only ever after the #", () => {
  const url = new URL(reportHref("en", input), "https://example.com");
  expect(url.pathname + url.search).toBe("/en/report");
});

test("missing and overlong details don't break it", () => {
  expect(parseReport("")).toEqual({ name: "", birthDate: "", system: "chaldean", seen: false });
  expect(parseReport(`n=${"a".repeat(500)}`).name).toHaveLength(101);
});
