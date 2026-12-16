"use client";

import { createContext, useContext, useRef, type ReactNode, type RefObject } from "react";
import { BirthDateField, useBirthDate, type BirthDateLabels } from "@/components/calculator/birth-date-field";
import {
  LO_SHU_LAYOUT,
  LO_SHU_PLANES,
  loShuGrid,
  loShuPlanes,
  type DateError,
  type LoShuGrid,
  type LoShuPlaneId,
} from "@/lib/numerology";
import { LoShuSquare } from "./lo-shu-square";
import { PlaneMark } from "./plane-mark";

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
  const { date, error } = useBirthDate(dateRef);
  return (
    <YourGridContext value={{ dateRef, grid: date && loShuGrid(date), error }}>
      {children}
    </YourGridContext>
  );
}

/** Shown before a date is entered: the traditional square, with each number once. */
const FULL_SQUARE: LoShuGrid = {
  rows: LO_SHU_LAYOUT.map((row) => row.map((digit) => ({ digit, count: 1 }))),
  missing: [],
};

export type GridLabels = BirthDateLabels & {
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
};

/** The date is never sent anywhere: the grid is worked out on this page. */
export function GridForm({ labels }: { labels: GridLabels }) {
  const { dateRef, grid, error } = useYourGrid();
  return (
    <div className="mx-auto flex w-full max-w-96 flex-col gap-5">
      <BirthDateField ref={dateRef} error={error} labels={labels} />
      <div>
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
  const link = "inline-flex min-h-11 min-w-8 items-center text-gold hover:text-gold-bright";
  return (
    <div className="animate-rise">
      <dl className="grid gap-x-8 gap-y-3 sm:grid-cols-2">
        <div>
          <dt className="text-sm text-dim">{labels.completePlanes}</dt>
          <dd className="flex flex-col items-start">
            {complete.length
              ? complete.map(({ id }) => (
                  <a key={id} href={`#${id}`} className={`${link} font-semibold`}>
                    {labels.planes[id]}
                  </a>
                ))
              : labels.noCompletePlanes}
          </dd>
        </div>
        <div>
          <dt className="text-sm text-dim">{labels.missing}</dt>
          <dd className="flex flex-wrap gap-x-3">
            {grid.missing.length
              ? grid.missing.map((digit) => (
                  <a key={digit} href={`#number-${digit}`} className={`${link} display text-2xl font-bold`}>
                    {digit}
                  </a>
                ))
              : labels.noneMissing}
          </dd>
        </div>
      </dl>
      <a href="#numbers" className="link mt-2 inline-flex min-h-11 items-center font-semibold">
        {labels.seeReadings}
      </a>
    </div>
  );
}

type PlaneRowProps = {
  id: LoShuPlaneId;
  name: string;
  /** "Empty", "1 of 3", "2 of 3", "Complete". */
  statuses: string[];
  children: ReactNode;
};

/** A plane with its place in the square. With a date entered, it shows how much of it you have. */
export function PlaneRow({ id, name, statuses, children }: PlaneRowProps) {
  const { grid } = useYourGrid();
  const digits: readonly number[] = LO_SHU_PLANES[id];
  const missing = grid ? digits.filter((digit) => grid.missing.includes(digit)) : [];
  const isComplete = grid !== null && !missing.length;
  return (
    <li id={id} className="flex scroll-mt-6 gap-5 border-t border-tile-line py-7">
      <PlaneMark digits={digits} missing={missing} />
      <div className="min-w-0">
        <h3 className={`display text-xl font-semibold ${isComplete ? "text-gold" : ""}`}>{name}</h3>
        <p className="text-sm text-dim">
          {digits.join(" · ")}
          {grid && <span className={`ml-3 ${isComplete ? "text-gold" : ""}`}>{statuses[3 - missing.length]}</span>}
        </p>
        {children}
      </div>
    </li>
  );
}

type ReadingProps = { digit: number; times: number; label: string; yours: string; children: ReactNode };

/** One of a number's five readings. With a date entered, yours stands out and the others step back. */
export function Reading({ digit, times, label, yours, children }: ReadingProps) {
  const { grid } = useYourGrid();
  const count = grid?.rows.flat().find((cell) => cell.digit === digit)?.count;
  // The last reading covers four or more.
  const isYours = count !== undefined && Math.min(count, 4) === times;
  const tone = isYours ? "text-ivory" : grid ? "text-faint" : "text-mist";
  return (
    <div className={`grid gap-x-6 transition-colors sm:grid-cols-[8rem_minmax(0,1fr)] ${tone}`}>
      <dt className={`display text-lg font-bold ${isYours || !grid ? "text-gold" : ""}`}>
        {label}
        {isYours && <span className="ml-2 font-sans text-sm font-semibold">{yours}</span>}
      </dt>
      <dd>{children}</dd>
    </div>
  );
}
