import { describe, expect, it } from "vitest";
import { cardPath, isCardType, parseCardInput, type RawCardInput } from "./share-card";

/** A valid input. Each test changes only the value it is about. */
const valid: RawCardInput = { name: "Aarav", number: "2", theme: "teal", lang: "en" };

describe("parseCardInput", () => {
  it("returns clean values", () => {
    expect(parseCardInput({ name: "John Doe", number: "2", theme: "teal", lang: "hi" })).toEqual({
      ok: true,
      name: "John",
      number: 2,
      theme: "teal",
      locale: "hi",
    });
  });

  it.each([
    ["a surname after a space", "Aarav Sharma", "Aarav"],
    ["a surname after a tab", "Aarav\tSharma", "Aarav"],
    ["spaces around the name", "  Aarav  ", "Aarav"],
    ["letters past the 20th", "Abcdefghijklmnopqrstuvwxyz", "Abcdefghijklmnopqrst"],
    ["nothing from a Hindi name", "श्रेया", "श्रेया"],
    ["nothing from an accented name", "José", "José"],
    // Our fonts can't draw these, so they would be sent to Google Fonts.
    ["emoji", "Aarav🙂", "Aarav"],
    ["letters from other scripts", "Aarav ஆரவ்", "Aarav"],
  ])("removes %s", (_case, name, expected) => {
    expect(parseCardInput({ ...valid, name })).toMatchObject({ ok: true, name: expected });
  });

  it.each([null, "", "   ", "ஆரவ்", "🙂"])("rejects the name %j", (name) => {
    expect(parseCardInput({ ...valid, name })).toEqual({ ok: false, error: "no name provided" });
  });

  it.each(["1", "5", "9"])("accepts the number %s", (number) => {
    expect(parseCardInput({ ...valid, number })).toMatchObject({ ok: true, number: Number(number) });
  });

  it.each([null, "", "0", "10", "11", "22", "33", "abc"])("rejects the number %j", (number) => {
    expect(parseCardInput({ ...valid, number })).toEqual({ ok: false, error: "number not in range" });
  });

  it.each(["gold", "rose", "teal"])("keeps the theme %s", (theme) => {
    expect(parseCardInput({ ...valid, theme })).toMatchObject({ ok: true, theme });
  });

  it.each([null, "", "pink"])("uses gold for the theme %j", (theme) => {
    expect(parseCardInput({ ...valid, theme })).toMatchObject({ ok: true, theme: "gold" });
  });

  it.each([null, "", "fr"])("uses English for the language %j", (lang) => {
    expect(parseCardInput({ ...valid, lang })).toMatchObject({ ok: true, locale: "en" });
  });
});

describe("cardPath", () => {
  it("makes an address that parses back to the same card", () => {
    const card = { name: "आरव", number: 2, theme: "rose", locale: "hi" } as const;
    const { pathname, searchParams } = new URL(cardPath("story", card), "https://example.com");
    expect(pathname).toBe("/api/og/story");
    const get = (key: string) => searchParams.get(key);
    expect(
      parseCardInput({ name: get("name"), number: get("number"), theme: get("theme"), lang: get("lang") }),
    ).toEqual({ ok: true, ...card });
  });
});

describe("isCardType", () => {
  it.each([
    ["story", true],
    ["og", true],
    ["banana", false],
  ])("%s is %s", (type, expected) => {
    expect(isCardType(type)).toBe(expected);
  });
});
