import type { Meaning } from "@/i18n/meanings";
import type { NumberResult, Step } from "@/lib/numerology";

type Props = {
  name: string;
  /** What the number is worked out from, e.g. "vowels". */
  from?: string;
  result: NumberResult | null;
  meaning?: Pick<Meaning, "title" | "about">;
  /** The full meaning page, where there is one. */
  more?: { href: string; label: string };
  /** Shown when there were no letters to add. */
  emptyText: string;
  masterText?: string;
};

export function NumberCard({ name, from, result, meaning, more, emptyText, masterText }: Props) {
  return (
    <li className="glass flex flex-col rounded-[1.25rem] p-6.5">
      <div className="flex items-start justify-between gap-3">
        <h3 className="min-w-0">
          <span className="block text-[0.8125rem] text-dim">{from ? `${name} · ${from}` : name}</span>
          {meaning && <span className="display mt-1.5 block text-[1.3125rem] font-semibold">{meaning.title}</span>}
        </h3>
        {result && <p className="display text-[2.875rem] leading-none! font-bold text-gold">{result.value}</p>}
      </div>
      <p className="mt-3 mb-3.5 text-[0.9375rem] text-mist">{meaning?.about ?? emptyText}
        {more && (
          <>
            {" "}
            <a href={more.href} aria-label={`${more.label}: ${name}`} className="link whitespace-nowrap">
              {more.label}
            </a>
          </>
        )}
      </p>
      {result && (
        <div className="mt-auto border-t border-tile-line pt-3 text-[0.8125rem] text-faint">
          <ol className="space-y-1.5">
            {result.steps.map((step, i) => (
              <li key={i}>
                <StepLine step={step} />
              </li>
            ))}
          </ol>
          {masterText && <p className="mt-2">{masterText}</p>}
        </div>
      )}
    </li>
  );
}

/** "R2 + A1 + M4 = 7" for letters, "1 + 5 = 6" for digits. */
function StepLine({ step }: { step: Step }) {
  const isLetters = step.kind === "letters";
  // Only one thing to add, so there is no sum to show.
  if (!isLetters && step.terms.length === 1) return <span className="tabular-nums">{step.total}</span>;
  return (
    <span className="flex flex-wrap items-end gap-x-1 gap-y-1.5 leading-tight tabular-nums">
      {step.terms.map((term, i) => (
        <span key={i} className="inline-flex items-end gap-x-1">
          {i > 0 && <span>+</span>}
          {isLetters ? (
            <span className="inline-flex flex-col items-center">
              <span className="text-[0.6875rem]">{term.label}</span>
              <span className="text-mist">{term.value}</span>
            </span>
          ) : (
            <span className="text-mist">{term.label}</span>
          )}
        </span>
      ))}
      <span>=</span>
      <span className="font-semibold text-ivory">{step.total}</span>
    </span>
  );
}
