import {
  bhagyank,
  loShuGrid,
  loShuPlanes,
  nameNumber,
  reduceNumber,
  type CalendarDate,
  type LoShuPlaneId,
  type NumberResult,
} from "./numerology";

/** Facts worked out by the calculator's own engine, so the meaning pages can't disagree with it. */

export const FACTS_FIRST_YEAR = 1950;
export const FACTS_LAST_YEAR = 2025;

function* allDates(): Generator<CalendarDate> {
  const end = Date.UTC(FACTS_LAST_YEAR, 11, 31);
  for (let time = Date.UTC(FACTS_FIRST_YEAR, 0, 1); time <= end; time += 86_400_000) {
    const date = new Date(time);
    yield { year: date.getUTCFullYear(), month: date.getUTCMonth() + 1, day: date.getUTCDate() };
  }
}

export type BhagyankFacts = {
  /** Share of all dates from 1950 to 2025, in percent. */
  percent: number;
  /** The first totals that lead here, smallest first, e.g. 11, 20, 29, 38 and 47 for Bhagyank 2. */
  totals: number[];
};

let bhagyankTable: Map<number, BhagyankFacts> | undefined;

function buildBhagyankTable(): Map<number, BhagyankFacts> {
  const found = new Map<number, { dates: number; totals: Set<number> }>();
  let dates = 0;
  for (const date of allDates()) {
    const { value, compound } = bhagyank(date);
    const entry = found.get(value) ?? { dates: 0, totals: new Set<number>() };
    entry.dates++;
    entry.totals.add(compound);
    found.set(value, entry);
    dates++;
  }
  return new Map(
    Array.from(found, ([value, entry]) => [
      value,
      { percent: (entry.dates / dates) * 100, totals: [...entry.totals].sort((a, b) => a - b) },
    ]),
  );
}

export function bhagyankFacts(value: number): BhagyankFacts {
  bhagyankTable ??= buildBhagyankTable();
  const facts = bhagyankTable.get(value);
  if (!facts) throw new RangeError(`No date gives Bhagyank ${value}`);
  return facts;
}

export type LoShuFacts = {
  /** Share of grids with each plane complete, in percent. */
  planePercent: Record<LoShuPlaneId, number>;
  /** Every date whose grid has all nine numbers. */
  fullGrids: CalendarDate[];
};

let loShuTable: LoShuFacts | undefined;

export function loShuFacts(): LoShuFacts {
  return (loShuTable ??= buildLoShuTable());
}

function buildLoShuTable(): LoShuFacts {
  const complete = new Map<LoShuPlaneId, number>();
  const fullGrids: CalendarDate[] = [];
  let dates = 0;
  for (const date of allDates()) {
    const grid = loShuGrid(date);
    dates++;
    if (!grid.missing.length) fullGrids.push(date);
    for (const { id, status } of loShuPlanes(grid)) {
      complete.set(id, (complete.get(id) ?? 0) + (status === "complete" ? 1 : 0));
    }
  }
  const planePercent = Object.fromEntries(Array.from(complete, ([id, count]) => [id, (count / dates) * 100]));
  return { planePercent: planePercent as Record<LoShuPlaneId, number>, fullGrids };
}

/** A date to show the working with: the first day of 15 March, 16 March… 1990 that gives this number. */
export function exampleBirthDate(value: number): { date: CalendarDate; result: NumberResult } {
  for (let offset = 0; offset < 20_000; offset++) {
    const day = new Date(Date.UTC(1990, 2, 15 + offset));
    const date = { year: day.getUTCFullYear(), month: day.getUTCMonth() + 1, day: day.getUTCDate() };
    const result = bhagyank(date);
    if (result.value === value) return { date, result };
  }
  throw new RangeError(`No date gives Bhagyank ${value}`);
}

/** The days of the month with this Moolank, e.g. 5, 14 and 23 for Moolank 5. */
export function moolankDays(value: number): number[] {
  return Array.from({ length: 31 }, (_, i) => i + 1).filter(
    (day) => reduceNumber(day, { keepMasters: false }).value === value,
  );
}

const COMMON_NAMES =
  "Aarav Vivaan Aditya Arjun Krishna Ishaan Rohan Rahul Amit Vikram Karan Kabir Ravi Suresh Ramesh Anil Sunil Priya Ananya Diya Saanvi Anika Kavya Riya Neha Pooja Sneha Meera Lakshmi Sita Geeta Radha Sunita Anjali Deepika Shreya Nisha Asha Harpreet Gurpreet Manpreet Fatima Ayesha Imran Salman Farhan Joseph Thomas Mary Venkatesh Subramaniam Balakrishnan Padmavathi Saraswati Parvati Siddharth Abhishek Aishwarya Vishwanath Raghavendra Purushottam Dhruv Tara Mohan Gopal Manoj Vijay Sanjay Ajay Rekha Jaya Kiran Jyoti Nandini Swati Pallavi Harish Ganesh Mahesh Dinesh Naveen Prakash Zoya Zara Simran Jasleen Tanvi Isha Leela Hemant Bhavna Yusuf Gopalakrishnan Vishnuvardhan Harshvardhan Pushpa Chandrashekhar Yashoda Subhash".split(
    " ",
  );

/** 33 is too high a total for most first names, so these give it some examples. */
const FULL_NAMES = ["Rahul Sharma", "Vikram Singh", "Meera Sharma", "Aditya Patel"];

/** Names whose Chaldean letters finish on this number, with the total before reducing. */
export function exampleNames(value: number, limit = 4): { name: string; total: number }[] {
  return [...COMMON_NAMES, ...FULL_NAMES]
    .map((name) => ({ name, result: nameNumber(name.toUpperCase().replace(/ /g, ""), "chaldean")! }))
    .filter(({ result }) => result.value === value)
    .slice(0, limit)
    .map(({ name, result }) => ({ name, total: result.compound }));
}
