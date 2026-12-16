"use client";

import type { CSSProperties } from "react";
import type { Meaning } from "@/i18n/meanings";

type Props = {
  label: string;
  readMore: string;
  /** `href` is the full meaning page, where there is one in this language. */
  items: (Meaning & { number: number; href?: string })[];
};

/**
 * Tiles that open one meaning at a time. They are radio buttons, and CSS shows the meaning of the
 * chosen one, so a tap works even before (or without) JavaScript.
 */
export function NumberExplorer({ label, readMore, items }: Props) {
  const showChosen = items
    .map(({ number }) => `.explorer:has(#number-${number}:checked) #meaning-${number}{display:flex}`)
    .join("");

  // On a phone the tiles fill the screen, so the meaning would open out of sight.
  function scrollToMeaning(number: number) {
    document.getElementById(`meaning-${number}`)?.scrollIntoView({ block: "nearest" });
  }

  return (
    <div className="explorer">
      <style>{showChosen}</style>
      <div
        role="radiogroup"
        aria-label={label}
        className="grid grid-cols-2 gap-2.5 min-[22rem]:grid-cols-3 md:grid-cols-6 md:gap-3.5"
      >
        {items.map(({ number, title, planet }, i) => (
          <label
            key={number}
            // Tiles further right start lower, so each row settles from left to right.
            style={{ "--shift": `${24 + (i % 6) * 10}px` } as CSSProperties}
            className="scroll-in relative flex min-w-0 cursor-pointer flex-col items-start rounded-[1.125rem] border border-tile-line bg-tile p-3 transition hover:-translate-y-0.5 hover:border-gold has-checked:border-gold has-checked:bg-raised has-checked:ring-4 has-checked:ring-gold/12 has-focus-visible:outline-3 has-focus-visible:outline-offset-3 has-focus-visible:outline-gold md:p-5"
          >
            <input
              type="radio"
              name="number"
              id={`number-${number}`}
              onChange={() => scrollToMeaning(number)}
              className="sr-only"
            />
            <span className="display block text-[2.375rem] leading-none font-bold text-gold">{number}</span>
            <span className="mt-2.5 block max-w-full text-[0.8125rem] leading-snug font-semibold wrap-break-word md:text-sm">
              {title.replace(/^The /, "")}
            </span>
            <span className="mt-1 block text-xs text-dim">{planet}</span>
          </label>
        ))}
      </div>
      <div aria-live="polite">
        {items.map(({ number, title, planet, keywords, about, href }) => (
          <div
            key={number}
            id={`meaning-${number}`}
            className="glass mt-4.5 hidden animate-rise scroll-my-4 flex-wrap items-center gap-7 p-6 md:px-8 md:py-7"
          >
            <div className="relative m-2.5 flex size-24 flex-none items-center justify-center rounded-full bg-raised">
              <div className="orbit -inset-2.5" />
              <span className="display text-[2.75rem] font-bold text-gold">{number}</span>
            </div>
            <div className="min-w-0 flex-[1_1_17.5rem]">
              <h3 className="display text-2xl font-semibold">
                {title} <span className="text-[0.9375rem] font-medium text-dim">· {planet}</span>
              </h3>
              <p className="mt-1.5 text-sm text-gold">{keywords}</p>
              <p className="mt-2.5 text-mist">{about}</p>
            </div>
            {href && (
              <a
                href={href}
                aria-label={`${readMore}: ${title}`}
                className="link inline-flex min-h-11 items-center text-[0.9375rem] font-semibold"
              >
                {readMore}
              </a>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
