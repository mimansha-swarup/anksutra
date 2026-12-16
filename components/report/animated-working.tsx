"use client";

import { LazyMotion } from "motion/react";
import * as m from "motion/react-m";
import { useState } from "react";
import type { Step } from "@/lib/numerology";

const loadFeatures = () => import("./motion-features").then((module) => module.default);

type Token = { text: string; kind: "term" | "sign" | "total" };

function toTokens(step: Step): Token[] {
  return [
    ...step.terms.flatMap((term, i): Token[] => [
      ...(i > 0 ? [{ text: "+", kind: "sign" } as const] : []),
      { text: term.label, kind: "term" },
    ]),
    { text: "=", kind: "sign" },
    { text: String(step.total), kind: "total" },
  ];
}

const STYLES: Record<Token["kind"], string> = {
  term: "text-chalk",
  sign: "text-neel-line",
  total: "text-haldi font-bold",
};

const SECONDS_PER_TOKEN = 0.09;

/**
 * Plays the digit sum one piece at a time. The full sum is in the server's HTML;
 * CSS shows it at once for reduced motion, and <noscript> does when there is no JavaScript.
 */
export function AnimatedWorking({ steps, labels }: { steps: Step[]; labels: { skip: string; replay: string } }) {
  const [run, setRun] = useState({ id: 0, animate: true });
  const [playing, setPlaying] = useState(true);

  const rows = steps.map(toTokens);
  const rowStart = rows.map((_, i) => rows.slice(0, i).reduce((count, row) => count + row.length, 0));
  const lastIndex = rows.reduce((count, row) => count + row.length, 0) - 1;

  function toggle() {
    setRun({ id: run.id + 1, animate: !playing });
    setPlaying(!playing);
  }

  return (
    <div>
      <noscript>
        <style>{`.working-token{opacity:1!important;transform:none!important}.working-control{display:none!important}`}</style>
      </noscript>
      <LazyMotion features={loadFeatures} strict>
        <ol key={run.id} className="space-y-3">
          {rows.map((tokens, row) => {
            const isLast = row === rows.length - 1;
            return (
              <li key={row}>
                <span className="sr-only">{tokens.map((token) => token.text).join(" ")}</span>
                <span
                  aria-hidden="true"
                  className={`flex flex-wrap items-baseline gap-x-2 leading-none tabular-nums sm:gap-x-3 ${isLast ? "text-5xl sm:text-7xl" : "text-3xl sm:text-5xl"}`}
                >
                  {tokens.map((token, i) => {
                    const index = rowStart[row] + i;
                    return (
                      <m.span
                        key={i}
                        className={`working-token inline-block ${STYLES[token.kind]}`}
                        initial={run.animate ? { opacity: 0, y: -14 } : false}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: index * SECONDS_PER_TOKEN, duration: 0.25, ease: "easeOut" }}
                        onAnimationComplete={index === lastIndex ? () => setPlaying(false) : undefined}
                      >
                        {token.text}
                      </m.span>
                    );
                  })}
                </span>
              </li>
            );
          })}
        </ol>
      </LazyMotion>
      <button
        type="button"
        onClick={toggle}
        className="working-control mt-5 min-h-11 rounded-md border-2 border-neel-line px-4 font-medium hover:border-chalk"
      >
        {playing ? labels.skip : labels.replay}
      </button>
    </div>
  );
}
