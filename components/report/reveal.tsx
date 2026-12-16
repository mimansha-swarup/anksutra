import type { CSSProperties } from "react";

export type WorkingLine = { label: string; value: string };

type Props = {
  title: string;
  skip: string;
  value: number;
  lines: WorkingLine[];
  /** Called when it has finished or been skipped. */
  onDone: () => void;
};

const STEP_MS = 750;
const HOLD_MS = 1200;

const at = (ms: number) => ({ "--at": `${ms}ms` }) as CSSProperties;

/**
 * Covers the profile while the Bhagyank is worked out line by line, then fades away.
 * It is all CSS (see .reveal in globals.css). The same working is in the profile below,
 * so screen readers only get the button to skip it.
 */
export function Reveal({ title, skip, value, lines, onDone }: Props) {
  const last = (lines.length - 1) * STEP_MS;
  return (
    <div
      className="reveal fixed inset-0 z-10 overflow-x-hidden overflow-y-auto bg-night"
      style={at(last + HOLD_MS)}
      // The steps inside have animations too, and theirs also arrive here.
      onAnimationEnd={(event) => event.target === event.currentTarget && onDone()}
    >
      <div className="stars" />
      <div className="wrap flex min-h-full flex-col items-center justify-center pt-24 pb-10 text-center short:pt-20 short:pb-4">
        <p aria-hidden="true" className="kicker">
          {title}
        </p>
        <div
          aria-hidden="true"
          className="relative my-16 flex size-36 short:my-12 short:size-28 flex-none items-center justify-center rounded-full bg-[radial-gradient(circle,#2a2140,#140f27)] sm:not-short:size-47.5"
        >
          <div className="orbit" />
          <div className="orbit orbit-outer" />
          <span className="reveal-wait absolute text-[2.5rem] text-[#5e5680]" style={at(last)}>
            ✦
          </span>
          <span className="reveal-number display text-[5.5rem] leading-none! font-bold text-gold" style={at(last)}>
            {value}
          </span>
        </div>
        <ol aria-hidden="true" className="flex w-full max-w-130 flex-col gap-3 short:gap-2">
          {lines.map((line, i) => (
            <li
              key={i}
              className="reveal-step flex items-center justify-between gap-4 rounded-2xl border border-[#362c60] bg-[#1a1530] px-5 py-3.5 short:py-2"
              style={at(i * STEP_MS)}
            >
              <span className="text-left text-[0.9375rem] text-dim">{line.label}</span>
              <span className="text-right font-display whitespace-nowrap sm:text-xl">{line.value}</span>
            </li>
          ))}
        </ol>
        <button
          type="button"
          onClick={onDone}
          className="mt-7 inline-flex cursor-pointer short:mt-5 min-h-11 items-center rounded-full border border-field-line px-5 text-sm font-medium text-mist hover:border-gold"
        >
          {skip}
        </button>
      </div>
    </div>
  );
}
