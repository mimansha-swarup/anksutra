import type { NumberResult, Step, Term } from "./types";

export const MASTER_NUMBERS = [11, 22, 33] as const;

export type ReduceOptions = { keepMasters: boolean };

export function isMasterNumber(n: number): boolean {
  return (MASTER_NUMBERS as readonly number[]).includes(n);
}

export function digitTerms(digits: string): Term[] {
  return Array.from(digits, (digit) => ({ label: digit, value: Number(digit) }));
}

export function sumTerms(terms: Term[]): number {
  return terms.reduce((sum, term) => sum + term.value, 0);
}

export function digitStep(digits: string): Step {
  const terms = digitTerms(digits);
  return { kind: "digits", terms, total: sumTerms(terms) };
}

/** The digit-sum steps that take `n` to its final number. Empty if it is already final. */
export function reductionSteps(n: number, { keepMasters }: ReduceOptions): Step[] {
  const steps: Step[] = [];
  let current = n;
  while (current > 9 && !(keepMasters && isMasterNumber(current))) {
    const step = digitStep(String(current));
    steps.push(step);
    current = step.total;
  }
  return steps;
}

/** Reduce a whole number, such as a day of the month. */
export function reduceNumber(n: number, options: ReduceOptions): NumberResult {
  if (!Number.isInteger(n) || n < 1) {
    throw new RangeError(`Expected a positive whole number, got ${n}`);
  }
  const reduction = reductionSteps(n, options);
  // A number that is already final still gets one line of working, "5 = 5".
  const steps: Step[] = reduction.length
    ? reduction
    : [{ kind: "digits", terms: [{ label: String(n), value: n }], total: n }];
  return { value: steps[steps.length - 1].total, compound: n, steps };
}

/** Add up a first line of terms (letters or date digits), then reduce the total. */
export function sumAndReduce(first: Step, options: ReduceOptions): NumberResult {
  const steps = [first, ...reductionSteps(first.total, options)];
  return { value: steps[steps.length - 1].total, compound: first.total, steps };
}

/** "38/11/2": the compound number and every stage down to a single digit. */
export function formatCompound(result: NumberResult): string {
  const stages = [result.compound];
  for (const step of reductionSteps(result.compound, { keepMasters: false })) {
    stages.push(step.total);
  }
  return stages.join("/");
}
