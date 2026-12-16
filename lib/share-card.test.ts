import { describe, expect, it } from "vitest";
import { isCardType, parseCardInput, type RawCardInput } from "./share-card";

/** A valid input. Each test changes only the value it is about. */
const valid: RawCardInput = { name: "Aarav", number: "11", theme: "teal" };

describe("parseCardInput", () => {
  it("returns clean values", () => {
    expect(parseCardInput({ name: "John Doe", number: "11", theme: "teal" })).toEqual({
      ok: true,
      name: "John",
      number: 11,
      theme: "teal",
    });
  });

  it.each([
    ["a surname after a space", "Aarav Sharma", "Aarav"],
    ["a surname after a tab", "Aarav\tSharma", "Aarav"],
    ["spaces around the name", "  Aarav  ", "Aarav"],
    ["letters past the 20th", "Abcdefghijklmnopqrstuvwxyz", "Abcdefghijklmnopqrst"],
    ["nothing from a Hindi name", "आरव", "आरव"],
  ])("removes %s", (_case, name, expected) => {
    expect(parseCardInput({ ...valid, name })).toMatchObject({ ok: true, name: expected });
  });

  it.each([null, "", "   "])("rejects the name %j", (name) => {
    expect(parseCardInput({ ...valid, name })).toEqual({ ok: false, error: "no name provided" });
  });

  it.each(["1", "9", "11", "22", "33"])("accepts the number %s", (number) => {
    expect(parseCardInput({ ...valid, number })).toMatchObject({ ok: true, number: Number(number) });
  });

  it.each([null, "", "0", "10", "34", "abc"])("rejects the number %j", (number) => {
    expect(parseCardInput({ ...valid, number })).toEqual({ ok: false, error: "number not in range" });
  });

  it.each(["gold", "rose", "teal"])("keeps the theme %s", (theme) => {
    expect(parseCardInput({ ...valid, theme })).toMatchObject({ ok: true, theme });
  });

  it.each([null, "", "pink"])("uses gold for the theme %j", (theme) => {
    expect(parseCardInput({ ...valid, theme })).toMatchObject({ ok: true, theme: "gold" });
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
