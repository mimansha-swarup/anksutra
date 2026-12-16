import type { NumberResult, Step } from "@/lib/numerology";

type Props = {
  title: string;
  about: string;
  result: NumberResult | null;
  /** Shown instead of a number when there were no letters to add. */
  emptyText: string;
  masterText?: string;
};

export function NumberEntry({ title, about, result, emptyText, masterText }: Props) {
  return (
    <li className="grid grid-cols-[4.5rem_minmax(0,1fr)] gap-x-4">
      <p className="text-6xl leading-none font-bold text-haldi tabular-nums">{result?.value}</p>
      <div>
        <h3 className="text-xl font-semibold">{title}</h3>
        <p className="mt-1 text-mist">{about}</p>
        {result ? (
          <ol className="mt-3 space-y-2">
            {result.steps.map((step, i) => (
              <li key={i}>
                <StepLine step={step} />
              </li>
            ))}
          </ol>
        ) : (
          <p className="mt-3">{emptyText}</p>
        )}
        {masterText && <p className="mt-3">{masterText}</p>}
      </div>
    </li>
  );
}

/** "R2 + A1 + M4 = 7" for letters, "1 + 5 = 6" for digits. */
function StepLine({ step }: { step: Step }) {
  const isLetters = step.kind === "letters";
  // Only one thing to add, so there is no sum to show.
  if (!isLetters && step.terms.length === 1) return <span className="tabular-nums">{step.total}</span>;
  return (
    <span className="flex flex-wrap items-end gap-x-1.5 gap-y-2 leading-tight tabular-nums">
      {step.terms.map((term, i) => (
        <span key={i} className="inline-flex items-end gap-x-1.5">
          {i > 0 && <span className="text-mist">+</span>}
          {isLetters ? (
            <span className="inline-flex flex-col items-center">
              <span className="text-sm text-mist">{term.label}</span>
              <span>{term.value}</span>
            </span>
          ) : (
            <span>{term.label}</span>
          )}
        </span>
      ))}
      <span className="text-mist">=</span>
      <span className="font-semibold">{step.total}</span>
    </span>
  );
}
