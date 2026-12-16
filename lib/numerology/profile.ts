import { bhagyank, lifePath, moolank, parseBirthDate, personalYear, type DateError } from "./date";
import { loShuGrid, type LoShuGrid } from "./lo-shu";
import { nameNumber, parseName, personality, soulUrge, type NameError } from "./name";
import type { CalendarDate, NumberResult, NumerologySystem } from "./types";

export type ProfileInput = {
  name: string;
  /** "YYYY-MM-DD" */
  birthDate: string;
  system: NumerologySystem;
  today: CalendarDate;
};

export type Profile = {
  name: { latin: string; transliterated: boolean };
  birthDate: CalendarDate;
  system: NumerologySystem;
  year: number;
  lifePath: NumberResult;
  bhagyank: NumberResult;
  moolank: NumberResult;
  /** Null only in the rare case that a name has no letters of that kind. */
  nameNumber: NumberResult | null;
  soulUrge: NumberResult | null;
  personality: NumberResult | null;
  personalYear: NumberResult;
  loShu: LoShuGrid;
};

export type ProfileErrors = { name?: NameError; birthDate?: DateError };

export type ProfileOutcome = { ok: true; profile: Profile } | { ok: false; errors: ProfileErrors };

export function parseSystem(input: string | undefined): NumerologySystem {
  return input === "pythagorean" ? "pythagorean" : "chaldean";
}

export function buildProfile({ name, birthDate, system, today }: ProfileInput): ProfileOutcome {
  const parsedName = parseName(name);
  const parsedDate = parseBirthDate(birthDate, today);
  if (!parsedName.ok || !parsedDate.ok) {
    return {
      ok: false,
      errors: {
        ...(parsedName.ok ? {} : { name: parsedName.error }),
        ...(parsedDate.ok ? {} : { birthDate: parsedDate.error }),
      },
    };
  }

  const { latin, letters, transliterated } = parsedName;
  const { date } = parsedDate;
  return {
    ok: true,
    profile: {
      name: { latin, transliterated },
      birthDate: date,
      system,
      year: today.year,
      lifePath: lifePath(date),
      bhagyank: bhagyank(date),
      moolank: moolank(date),
      nameNumber: nameNumber(letters, system),
      soulUrge: soulUrge(letters, system),
      personality: personality(letters, system),
      personalYear: personalYear(date, today.year),
      loShu: loShuGrid(date),
    },
  };
}
