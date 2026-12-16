"use client";

import { createContext, useContext, useRef, useState, type ReactNode, type RefObject } from "react";
import { useFieldValue, useHydrated } from "@/components/calculator/use-field-value";
import { LoShuSquare } from "@/components/report/lo-shu-square";
import {
  LO_SHU_LAYOUT,
  LO_SHU_PLANES,
  loShuGrid,
  loShuPlanes,
  MIN_YEAR,
  parseBirthDate,
  type DateError,
  type LoShuGrid,
  type LoShuPlaneId,
} from "@/lib/numerology";
import { todayInIndia, toIsoDate } from "@/lib/today";

type YourGrid = {
  dateRef: RefObject<HTMLInputElement | null>;
  grid: LoShuGrid | null;
  error: DateError | null;
};

const YourGridContext = createContext<YourGrid | null>(null);

function useYourGrid(): YourGrid {
  const context = useContext(YourGridContext);
  if (!context) throw new Error("This has to be inside YourGridProvider");
  return context;
}

/**
 * Shares one grid between the form at the top and the guide below. The guide is written on the
 * server, so it can be read without JavaScript; the pieces here only mark what is yours.
 */
export function YourGridProvider({ children }: { children: ReactNode }) {
  const dateRef = useRef<HTMLInputElement>(null);
  const hydrated = useHydrated();
  const value = useFieldValue(dateRef, "");
  const parsed = hydrated && value ? parseBirthDate(value, todayInIndia()) : null;
  return (
    <YourGridContext
      value={{
        dateRef,
        grid: parsed?.ok ? loShuGrid(parsed.date) : null,
        error: parsed && !parsed.ok ? parsed.error : null,
      }}
    >
      {children}
    </YourGridContext>
  );
}

/** Shown before a date is entered: the traditional square, with each number once. */
const FULL_SQUARE: LoShuGrid = {
  rows: LO_SHU_LAYOUT.map((row) => row.map((digit) => ({ digit, count: 1 }))),
  missing: [],
};

export type GridLabels = {
  birthDate: string;
  privacy: string;
  square: string;
  yourGrid: string;
  missing: string;
  noneMissing: string;
  completePlanes: string;
  noCompletePlanes: string;
  seeReadings: string;
  /** "Not in your grid", "Appears once"…, by how many times a number appears. */
  counts: string[];
  planes: Record<LoShuPlaneId, string>;
  errors: Record<DateError, string>;
};

/** The date is never sent anywhere: the grid is worked out on this page. */
export function GridForm({ labels }: { labels: GridLabels }) {
  const { dateRef, grid, error } = useYourGrid();
  const hydrated = useHydrated();
  // While the year is being typed it reads as 0001, 0019…, so wait until the field is left.
  const [left, setLeft] = useState(false);
  const shownError = left ? error : null;

  return (
    <div className="glass flex flex-col gap-6 p-6 md:p-8.5">
      <div>
        <label htmlFor="d" className="block text-[0.8125rem] font-medium text-dim">
          {labels.birthDate}
        </label>
        <input
          ref={dateRef}
          id="d"
          type="date"
          min={`${MIN_YEAR}-01-01`}
          max={hydrated ? toIsoDate(todayInIndia()) : undefined}
          autoComplete="bday"
          onFocus={() => setLeft(false)}
          onBlur={() => setLeft(true)}
          aria-invalid={shownError ? true : undefined}
          aria-describedby={shownError ? "d-error" : "d-privacy"}
          className="field"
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
      <div className="mx-auto w-75 max-w-full">
        <LoShuSquare
          grid={grid ?? FULL_SQUARE}
          caption={grid ? labels.yourGrid : labels.square}
          describeCell={(digit, count) => (grid ? `${digit}: ${labels.counts[count]}` : String(digit))}
        />
      </div>
      <div aria-live="polite">{grid && <Summary grid={grid} labels={labels} />}</div>
    </div>
  );
}

function Summary({ grid, labels }: { grid: LoShuGrid; labels: GridLabels }) {
  const complete = loShuPlanes(grid).filter(({ status }) => status === "complete");
  const chip = "flex min-h-11 min-w-11 items-center justify-center rounded-xl border border-gold px-3.5 text-gold hover:bg-raised";
  return (
    <div className="animate-rise border-t border-tile-line pt-5">
      <dl className="flex flex-col gap-4">
        <div>
          <dt className="text-sm text-dim">{labels.completePlanes}</dt>
          <dd className="mt-1.5 flex flex-wrap gap-2">
            {complete.length
              ? complete.map(({ id }) => (
                  <a key={id} href={`#${id}`} className={`${chip} text-sm font-medium`}>
                    {labels.planes[id]}
                  </a>
                ))
              : labels.noCompletePlanes}
          </dd>
        </div>
        <div>
          <dt className="text-sm text-dim">{labels.missing}</dt>
          <dd className="mt-1.5 flex flex-wrap gap-2">
            {grid.missing.length
              ? grid.missing.map((digit) => (
                  <a key={digit} href={`#number-${digit}`} className={`${chip} display border-dashed text-xl font-bold`}>
                    {digit}
                  </a>
                ))
              : labels.noneMissing}
          </dd>
        </div>
      </dl>
      <a href="#numbers" className="link mt-4 inline-flex min-h-11 items-center font-semibold">
        {labels.seeReadings}
      </a>
    </div>
  );
}

type PlaneCardProps = {
  id: LoShuPlaneId;
  name: string;
  /** "Empty", "1 of 3", "2 of 3", "Complete". */
  statuses: string[];
  children: ReactNode;
};

/** A plane with its place in the square. With a date entered, it shows how much of it you have. */
export function PlaneCard({ id, name, statuses, children }: PlaneCardProps) {
  const { grid } = useYourGrid();
  const digits: readonly number[] = LO_SHU_PLANES[id];
  const missing = grid ? digits.filter((digit) => grid.missing.includes(digit)) : [];
  const isComplete = grid !== null && !missing.length;
  return (
    <li
      id={id}
      className={`scroll-mt-6 rounded-[1.25rem] border p-5.5 transition-colors ${isComplete ? "border-gold/60 bg-raised" : "border-tile-line bg-tile"}`}
    >
      <div className="flex items-center gap-4">
        <div aria-hidden="true" className="grid flex-none grid-cols-3 gap-1">
          {LO_SHU_LAYOUT.flat().map((digit) => {
            const style = !digits.includes(digit)
              ? "bg-field text-transparent"
              : missing.includes(digit)
                ? "border border-dashed border-gold text-gold"
                : "bg-gold text-gold-ink";
            return (
              <span key={digit} className={`flex size-6 items-center justify-center rounded-md text-xs font-bold ${style}`}>
                {digit}
              </span>
            );
          })}
        </div>
        <div className="min-w-0">
          <h3 className="display text-lg font-semibold">{name}</h3>
          <p className={`text-sm ${isComplete ? "text-gold" : "text-dim"}`}>
            {grid ? statuses[3 - missing.length] : digits.join(" · ")}
          </p>
        </div>
      </div>
      {children}
    </li>
  );
}

type ReadingProps = { digit: number; times: number; label: string; yours: string; children: ReactNode };

/** One of a number's five readings, marked when it is the one for your grid. */
export function Reading({ digit, times, label, yours, children }: ReadingProps) {
  const { grid } = useYourGrid();
  const count = grid?.rows.flat().find((cell) => cell.digit === digit)?.count;
  // The last reading covers four or more.
  const isYours = count !== undefined && Math.min(count, 4) === times;
  return (
    <div className={`-mx-3 rounded-xl border px-3 py-2 transition-colors ${isYours ? "border-gold/60 bg-raised" : "border-transparent"}`}>
      <dt className="font-semibold">
        {label}
        {isYours && <span className="ml-2 font-medium text-gold">{yours}</span>}
      </dt>
      <dd className="mt-0.5 text-mist">{children}</dd>
    </div>
  );
}
