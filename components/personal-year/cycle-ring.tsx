import type { ReactNode } from "react";
import { SINGLE_DIGITS } from "@/content/meanings/types";

type Props = {
  label: string;
  /** For each of the nine years, in order. */
  items: { href: string; name: string }[];
  /** The year to light up. */
  active?: number;
  /** The calendar year each one falls in, once a birth date is known. */
  calendarYears?: Record<number, number>;
  children: ReactNode;
};

/** The nine years as a clock: 1 at the top, going round and starting again. */
export function CycleRing({ label, items, active, calendarYears, children }: Props) {
  return (
    <nav aria-label={label} className="relative mx-auto aspect-square w-full max-w-92">
      {/* Nine arcs, 40 degrees apart, with gaps where the numbers sit. */}
      <svg aria-hidden="true" viewBox="0 0 100 100" className="absolute inset-0 size-full -rotate-90 text-[#5d5486]">
        <circle cx={50} cy={50} r={40} pathLength={360} fill="none" stroke="currentColor" strokeWidth={0.3} strokeDasharray="16 24" strokeDashoffset={-12} />
      </svg>
      <div className="absolute inset-[24%] flex flex-col items-center justify-center text-center">{children}</div>
      <ol>
        {SINGLE_DIGITS.map((n, i) => {
          const angle = ((i * 40 - 90) * Math.PI) / 180;
          const { href, name } = items[i];
          const year = calendarYears?.[n];
          return (
            <li
              key={n}
              className="absolute -translate-1/2"
              style={{ left: `${(50 + 40 * Math.cos(angle)).toFixed(2)}%`, top: `${(50 + 40 * Math.sin(angle)).toFixed(2)}%` }}
            >
              <a
                href={href}
                aria-label={year ? `${name}, ${year}` : name}
                aria-current={n === active ? "true" : undefined}
                className="display flex size-15 flex-col items-center justify-center rounded-full text-2xl leading-none! font-bold text-mist transition-colors hover:text-gold-bright aria-[current]:bg-gold aria-[current]:text-gold-ink aria-[current]:shadow-[0_0_2.25rem_#f2b54455]"
              >
                {n}
                {year && <span className="mt-1 font-sans text-xs font-medium tracking-normal">{year}</span>}
              </a>
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
