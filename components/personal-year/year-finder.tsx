"use client";

import { useRef } from "react";
import { BirthDateField, useBirthDate, type BirthDateLabels } from "@/components/calculator/birth-date-field";
import { personalYear } from "@/lib/numerology";
import { todayInIndia } from "@/lib/today";
import { CycleRing } from "./cycle-ring";

export type FinderLabels = BirthDateLabels & {
  ring: string;
  ringHint: string;
  /** With {year} and {number} still to fill in. */
  current: string;
  nextStart: string;
  readMore: string;
};

type Props = { labels: FinderLabels; years: { name: string; title: string; about: string; href: string; hasPage: boolean }[] };

/** Lights up the visitor's place in the nine-year cycle. The date never leaves the page. */
export function YearFinder({ labels, years }: Props) {
  const dateRef = useRef<HTMLInputElement>(null);
  const { date, error } = useBirthDate(dateRef);
  const year = todayInIndia().year;
  const number = date ? personalYear(date, year).value : undefined;
  // The number goes up by one each year, so the ring can show the next nine years.
  const calendarYears = number
    ? Object.fromEntries(years.map((_, i) => [i + 1, year + ((i + 1 - number + 9) % 9)]))
    : undefined;
  const mine = number ? years[number - 1] : undefined;

  return (
    <div className="mx-auto flex w-full max-w-96 flex-col gap-5">
      <BirthDateField ref={dateRef} error={error} labels={labels} />
      <CycleRing label={labels.ring} items={years} active={number} calendarYears={calendarYears}>
        {number ? (
          <p key={number} aria-hidden="true" className="display animate-rise text-8xl leading-none! font-bold text-gold">
            {number}
          </p>
        ) : (
          <p className="text-sm text-dim">{labels.ringHint}</p>
        )}
      </CycleRing>
      <div aria-live="polite">
        {number && mine && (
          <div className="animate-rise">
            <p className="text-sm text-dim">
              {labels.current.replace("{year}", String(year)).replace("{number}", String(number))}
            </p>
            <p className="display mt-1 text-2xl font-semibold">{mine.title}</p>
            <p className="mt-2 text-mist">{mine.about}</p>
            <p className="mt-2 text-sm text-dim">
              {labels.nextStart.replace("{year}", String(year + (10 - number)))}
            </p>
            {mine.hasPage && (
              <a href={mine.href} className="link mt-1 inline-flex min-h-11 items-center font-semibold">
                {labels.readMore}
              </a>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
