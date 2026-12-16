import { describe, expect, it } from "vitest";
import {
  bhagyank,
  buildProfile,
  formatCompound,
  isMasterNumber,
  isVowel,
  LETTER_VALUES,
  LO_SHU_LAYOUT,
  loShuGrid,
  moolank,
  nameNumber,
  parseBirthDate,
  parseName,
  parseSystem,
  personality,
  personalYear,
  reduceNumber,
  soulUrge,
  transliterateDevanagari,
  type CalendarDate,
  type NumberResult,
} from "./index";

const dob: CalendarDate = { day: 15, month: 8, year: 1995 };
const today: CalendarDate = { day: 16, month: 12, year: 2026 };

const totals = (result: NumberResult) => result.steps.map((step) => step.total);

function lettersOf(name: string): string {
  const parsed = parseName(name);
  if (!parsed.ok) throw new Error(`"${name}" did not parse: ${parsed.error}`);
  return parsed.letters;
}

describe("golden cases from the spec", () => {
  it("15-08-1995 sums to 38: Bhagyank 2, Moolank 6", () => {
    expect(bhagyank(dob)).toMatchObject({ value: 2, compound: 38 });
    expect(moolank(dob)).toMatchObject({ value: 6, compound: 15 });
  });

  it("the Personal Year for 15 August in 2026 is 24 → 6", () => {
    const result = personalYear(dob, 2026);
    expect(result).toMatchObject({ value: 6, compound: 24 });
    expect(result.steps[0].terms.map((term) => term.value)).toEqual([1, 5, 0, 8, 2, 0, 2, 6]);
  });

  it("RAM is 7 in Chaldean, and 14 → 5 in Pythagorean", () => {
    expect(nameNumber("RAM", "chaldean")).toMatchObject({ value: 7, compound: 7 });
    expect(nameNumber("RAM", "pythagorean")).toMatchObject({ value: 5, compound: 14 });
  });

  it('"r. am" gives the same letters as "RAM"', () => {
    expect(lettersOf("r. am")).toBe("RAM");
  });

  it("29 stays 11 when masters are kept, and becomes 2 for Moolank", () => {
    expect(reduceNumber(29, { keepMasters: true }).value).toBe(11);
    expect(moolank({ day: 29, month: 1, year: 2000 }).value).toBe(2);
  });
});

describe("reduction", () => {
  it.each([11, 22, 33])("keeps %i as a master number only when asked", (n) => {
    expect(isMasterNumber(n)).toBe(true);
    expect(reduceNumber(n, { keepMasters: true }).value).toBe(n);
    expect(reduceNumber(n, { keepMasters: false }).value).toBeLessThan(10);
  });

  it("does not treat 44 as a master number", () => {
    expect(reduceNumber(44, { keepMasters: true }).value).toBe(8);
  });

  it("shows one line of working for a number that is already final", () => {
    expect(reduceNumber(5, { keepMasters: false }).steps).toEqual([
      { kind: "digits", terms: [{ label: "5", value: 5 }], total: 5 },
    ]);
  });

  it.each([0, -3, 1.5, NaN])("rejects %s", (n) => {
    expect(() => reduceNumber(n, { keepMasters: false })).toThrow(RangeError);
  });

  it("formats the compound number down to one digit", () => {
    expect(formatCompound(reduceNumber(38, { keepMasters: true }))).toBe("38/11/2");
    expect(formatCompound(moolank({ day: 5, month: 1, year: 2000 }))).toBe("5");
  });
});

describe("working", () => {
  it("lists every step for a kept master number and a full reduction", () => {
    expect(totals(reduceNumber(38, { keepMasters: true }))).toEqual([11]);
    expect(totals(bhagyank(dob))).toEqual([38, 11, 2]);
  });

  it("always adds up, and ends on the value, for every day of a leap year", () => {
    for (let month = 1; month <= 12; month++) {
      for (let day = 1; day <= 31; day++) {
        const parsed = parseBirthDate(`2000-${String(month).padStart(2, "0")}-${String(day).padStart(2, "0")}`, today);
        if (!parsed.ok) continue;
        for (const result of [
          bhagyank(parsed.date),
          moolank(parsed.date),
          personalYear(parsed.date, 2026),
        ]) {
          for (const step of result.steps) {
            expect(step.terms.reduce((sum, term) => sum + term.value, 0)).toBe(step.total);
          }
          expect(totals(result).at(-1)).toBe(result.value);
        }
        expect(moolank(parsed.date).value).toBeLessThan(10);
        expect(bhagyank(parsed.date).value).toBeLessThan(10);
      }
    }
  });
});

describe("letters", () => {
  it.each(["chaldean", "pythagorean"] as const)("%s gives all 26 letters a value", (system) => {
    expect(Object.keys(LETTER_VALUES[system]).sort().join("")).toBe("ABCDEFGHIJKLMNOPQRSTUVWXYZ");
  });

  it("never uses 9 in Chaldean", () => {
    expect(Object.values(LETTER_VALUES.chaldean)).not.toContain(9);
  });

  it("treats Y as a consonant", () => {
    expect(isVowel("Y")).toBe(false);
    expect(isVowel("U")).toBe(true);
  });

  it("splits a name into vowels and consonants that add up to the whole", () => {
    const letters = lettersOf("Riya Sharma");
    const whole = nameNumber(letters, "chaldean")!;
    const vowels = soulUrge(letters, "chaldean")!;
    const consonants = personality(letters, "chaldean")!;
    expect(vowels.compound + consonants.compound).toBe(whole.compound);
  });

  it("returns null when a name has no vowels or no consonants", () => {
    expect(soulUrge("NG", "chaldean")).toBeNull();
    expect(personality("AI", "chaldean")).toBeNull();
  });
});

describe("parseName", () => {
  it("ignores digits, punctuation and extra spaces", () => {
    expect(lettersOf("  Anne-Marie   O'Neil 2nd ")).toBe("ANNEMARIEONEILND");
  });

  it("strips accents, including letters Unicode does not split", () => {
    expect(lettersOf("José Łukasz Øre Weiß")).toBe("JOSELUKASZOREWEISS");
  });

  it("converts Devanagari and says so", () => {
    expect(parseName("राम शर्मा")).toEqual({
      ok: true,
      latin: "Ram Sharma",
      letters: "RAMSHARMA",
      transliterated: true,
    });
  });

  it.each([
    ["", "empty"],
    ["   ", "empty"],
    ["123 .", "empty"],
    ["a".repeat(101), "tooLong"],
    ["ராம்", "unsupportedScript"],
    ["Ram ராம்", "unsupportedScript"],
    ["李", "unsupportedScript"],
  ])("rejects %j as %s", (input, error) => {
    expect(parseName(input)).toEqual({ ok: false, error });
  });
});

describe("transliterateDevanagari", () => {
  it.each([
    ["राम", "ram"],
    ["आरव", "arav"],
    ["कमला", "kamla"],
    ["राजकुमार", "rajkumar"],
    ["अमरनाथ", "amarnath"],
    ["कृष्ण", "krishna"],
    ["नरेंद्र", "narendra"],
    ["सिंह", "singh"],
    ["अंबिका", "ambika"],
    ["प्रियंका", "priyanka"],
    ["मिमांशा", "mimansha"],
    ["ज्ञान", "gyan"],
    ["लक्ष्मी", "lakshmi"],
    ["फ़राह", "farah"],
    ["ज़ोया", "zoya"],
    ["ऐश्वर्या", "aishvarya"],
    ["न", "na"],
    ["दुःख", "duhkh"],
  ])("%s → %s", (input, expected) => {
    expect(transliterateDevanagari(input)).toBe(expected);
  });

  it("leaves Latin text alone and ignores a stray vowel sign", () => {
    expect(transliterateDevanagari("Ram राम")).toBe("Ram ram");
    expect(transliterateDevanagari("\u093Eराम")).toBe("ram");
  });

  it("ignores Devanagari digits and punctuation", () => {
    expect(transliterateDevanagari("राम२")).toBe("ram");
  });
});

describe("parseBirthDate", () => {
  it("accepts today, a leap day and the earliest year", () => {
    expect(parseBirthDate("2026-12-16", today).ok).toBe(true);
    expect(parseBirthDate("2000-02-29", today).ok).toBe(true);
    expect(parseBirthDate("1900-01-01", today).ok).toBe(true);
  });

  it.each([
    ["", "empty"],
    ["15-08-1995", "invalid"],
    ["1995-8-15", "invalid"],
    ["1995-13-01", "invalid"],
    ["1995-00-10", "invalid"],
    ["1995-04-31", "invalid"],
    ["1995-01-00", "invalid"],
    ["2023-02-29", "invalid"],
    ["1900-02-29", "invalid"],
    ["1899-12-31", "tooEarly"],
    ["2026-12-17", "future"],
    ["2027-01-01", "future"],
  ])("rejects %j as %s", (input, error) => {
    expect(parseBirthDate(input, today)).toEqual({ ok: false, error });
  });
});

describe("loShuGrid", () => {
  it("is a magic square", () => {
    for (const row of LO_SHU_LAYOUT) expect(row.reduce<number>((a, b) => a + b, 0)).toBe(15);
  });

  it("counts the date's digits plus Moolank and Bhagyank", () => {
    // 1 5 8 1 9 9 5 from the date, then Moolank 6 and Bhagyank 2.
    const grid = loShuGrid(dob);
    expect(grid.rows.map((row) => row.map((cell) => cell.count))).toEqual([
      [0, 2, 1],
      [0, 2, 0],
      [1, 2, 1],
    ]);
    expect(grid.missing).toEqual([3, 4, 7]);
  });
});

describe("buildProfile", () => {
  it("builds every number for a valid name and date", () => {
    const outcome = buildProfile({ name: "Ram", birthDate: "1995-08-15", system: "chaldean", today });
    expect(outcome).toMatchObject({
      ok: true,
      profile: {
        name: { latin: "Ram", transliterated: false },
        year: 2026,
        bhagyank: { value: 2 },
        moolank: { value: 6 },
        nameNumber: { value: 7 },
        soulUrge: { value: 1 },
        personality: { value: 6 },
        personalYear: { value: 6 },
      },
    });
  });

  it("reports every problem at once", () => {
    expect(buildProfile({ name: "", birthDate: "2099-01-01", system: "chaldean", today })).toEqual({
      ok: false,
      errors: { name: "empty", birthDate: "future" },
    });
    expect(buildProfile({ name: "Ram", birthDate: "", system: "chaldean", today })).toEqual({
      ok: false,
      errors: { birthDate: "empty" },
    });
    expect(buildProfile({ name: "", birthDate: "1995-08-15", system: "chaldean", today })).toEqual({
      ok: false,
      errors: { name: "empty" },
    });
  });

  it("falls back to Chaldean for an unknown system", () => {
    expect(parseSystem("pythagorean")).toBe("pythagorean");
    expect(parseSystem("nonsense")).toBe("chaldean");
    expect(parseSystem(undefined)).toBe("chaldean");
  });
});

it("Personal Year goes up by one every calendar year and starts again after 9", () => {
  for (let year = 2000; year < 2100; year++) {
    const now = personalYear({ year: 1995, month: 8, day: 15 }, year).value;
    const next = personalYear({ year: 1995, month: 8, day: 15 }, year + 1).value;
    expect(next, `${year}`).toBe(now === 9 ? 1 : now + 1);
  }
});
