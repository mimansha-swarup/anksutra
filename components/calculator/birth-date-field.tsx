import { useState, type RefObject } from "react";
import { MIN_YEAR, parseBirthDate, type CalendarDate, type DateError } from "@/lib/numerology";
import { todayInIndia, toIsoDate } from "@/lib/today";
import { useFieldValue, useHydrated } from "./use-field-value";

/** The date in a `BirthDateField`, as it is typed. It stays on the page. */
export function useBirthDate(ref: RefObject<HTMLInputElement | null>): {
  date: CalendarDate | null;
  error: DateError | null;
} {
  const hydrated = useHydrated();
  const value = useFieldValue(ref, "");
  if (!hydrated || !value) return { date: null, error: null };
  const parsed = parseBirthDate(value, todayInIndia());
  return parsed.ok ? { date: parsed.date, error: null } : { date: null, error: parsed.error };
}

export type BirthDateLabels = { birthDate: string; privacy: string; errors: Record<DateError, string> };

type Props = { ref: RefObject<HTMLInputElement | null>; error: DateError | null; labels: BirthDateLabels };

export function BirthDateField({ ref, error, labels }: Props) {
  const hydrated = useHydrated();
  // While the year is being typed it reads as 0001, 0019…, so wait until the field is left.
  const [left, setLeft] = useState(false);
  const shownError = left ? error : null;
  return (
    <div>
      <label htmlFor="d" className="block text-[0.8125rem] font-medium text-dim">
        {labels.birthDate}
      </label>
      <input
        ref={ref}
        id="d"
        type="date"
        min={`${MIN_YEAR}-01-01`}
        max={hydrated ? toIsoDate(todayInIndia()) : undefined}
        autoComplete="bday"
        onFocus={() => setLeft(false)}
        onBlur={() => setLeft(true)}
        aria-invalid={shownError ? true : undefined}
        aria-describedby={shownError ? "d-error" : "d-privacy"}
        className="field rounded-full px-6"
      />
      {shownError && (
        <p id="d-error" className="mt-2 text-sm text-alert">
          {labels.errors[shownError]}
        </p>
      )}
      <p id="d-privacy" className="mt-2 text-[0.8125rem] text-faint">
        {labels.privacy}
      </p>
    </div>
  );
}
