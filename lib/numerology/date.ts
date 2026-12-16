import { digitStep, reduceNumber, sumAndReduce } from "./reduce";
import type { CalendarDate, NumberResult } from "./types";

export const MIN_YEAR = 1900;

export type DateError = "empty" | "invalid" | "tooEarly" | "future";

export type ParsedDate = { ok: true; date: CalendarDate } | { ok: false; error: DateError };

/** Parse "YYYY-MM-DD". `today` is passed in so this stays a pure function. */
export function parseBirthDate(input: string, today: CalendarDate): ParsedDate {
  const trimmed = input.trim();
  if (!trimmed) return { ok: false, error: "empty" };
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(trimmed);
  if (!match) return { ok: false, error: "invalid" };

  const date: CalendarDate = { year: Number(match[1]), month: Number(match[2]), day: Number(match[3]) };
  if (date.month < 1 || date.month > 12 || date.day < 1 || date.day > daysInMonth(date.year, date.month)) {
    return { ok: false, error: "invalid" };
  }
  if (date.year < MIN_YEAR) return { ok: false, error: "tooEarly" };
  if (compareDates(date, today) > 0) return { ok: false, error: "future" };
  return { ok: true, date };
}

function daysInMonth(year: number, month: number): number {
  if (month === 2) return (year % 4 === 0 && year % 100 !== 0) || year % 400 === 0 ? 29 : 28;
  return [4, 6, 9, 11].includes(month) ? 30 : 31;
}

function compareDates(a: CalendarDate, b: CalendarDate): number {
  return a.year - b.year || a.month - b.month || a.day - b.day;
}

const pad = (n: number, length: number) => String(n).padStart(length, "0");

/** 15 August 1995 → "15081995". */
export function dateDigits({ day, month, year }: CalendarDate): string {
  return pad(day, 2) + pad(month, 2) + pad(year, 4);
}

/** Day of birth, always 1–9. */
export function moolank({ day }: CalendarDate): NumberResult {
  return reduceNumber(day, { keepMasters: false });
}

/** Full date of birth, always 1–9. */
export function bhagyank(date: CalendarDate): NumberResult {
  return sumAndReduce(digitStep(dateDigits(date)), { keepMasters: false });
}

/** Full date of birth, keeping 11, 22 and 33. */
export function lifePath(date: CalendarDate): NumberResult {
  return sumAndReduce(digitStep(dateDigits(date)), { keepMasters: true });
}

/** Day and month of birth with a calendar year, always 1–9. */
export function personalYear({ day, month }: CalendarDate, year: number): NumberResult {
  return sumAndReduce(digitStep(dateDigits({ day, month, year })), { keepMasters: false });
}
