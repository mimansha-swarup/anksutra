import type { CalendarDate } from "./numerology";

const IST_OFFSET_MS = 5.5 * 60 * 60 * 1000;

/** The current date in India, wherever the code runs. India has no daylight saving. */
export function todayInIndia(now: Date = new Date()): CalendarDate {
  const shifted = new Date(now.getTime() + IST_OFFSET_MS);
  return { year: shifted.getUTCFullYear(), month: shifted.getUTCMonth() + 1, day: shifted.getUTCDate() };
}

export function toIsoDate({ year, month, day }: CalendarDate): string {
  return `${year}-${String(month).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
}
