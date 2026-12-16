"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";
import type { Meaning } from "@/i18n/meanings";

type Props = { items: (Meaning & { number: number })[] };

/** Tiles that open one meaning at a time. Without JavaScript, every meaning is shown. */
export function NumberExplorer({ items }: Props) {
  const [selected, setSelected] = useState<number | null>(null);
  const openPanel = useRef<HTMLDivElement>(null);

  // On a phone the tiles fill the screen, so the meaning would open out of sight.
  useEffect(() => {
    if (selected !== null) openPanel.current?.scrollIntoView({ block: "nearest" });
  }, [selected]);

  return (
    <>
      <noscript>
        <style>{".meaning-panel{display:flex!important}"}</style>
      </noscript>
      <div className="grid grid-cols-2 gap-2.5 min-[22rem]:grid-cols-3 md:grid-cols-6 md:gap-3.5">
        {items.map(({ number, title, planet }, i) => (
          <button
            key={number}
            type="button"
            // Tiles further right start lower, so each row settles from left to right.
            style={{ "--shift": `${24 + (i % 6) * 10}px` } as CSSProperties}
            aria-expanded={selected === number}
            aria-controls={`meaning-${number}`}
            onClick={() => setSelected(selected === number ? null : number)}
            className="scroll-in flex min-w-0 cursor-pointer flex-col items-start rounded-[1.125rem] border border-tile-line bg-tile p-3 text-left transition hover:-translate-y-0.5 hover:border-gold aria-expanded:border-gold aria-expanded:bg-raised aria-expanded:ring-4 aria-expanded:ring-gold/12 md:p-5"
          >
            <span className="display block text-[2.375rem] leading-none font-bold text-gold">{number}</span>
            <span className="mt-2.5 block max-w-full text-[0.8125rem] leading-snug font-semibold wrap-break-word md:text-sm">
              {title.replace(/^The /, "")}
            </span>
            <span className="mt-1 block text-xs text-dim">{planet}</span>
          </button>
        ))}
      </div>
      {items.map(({ number, title, planet, keywords, about }) => (
        <div
          key={number}
          id={`meaning-${number}`}
          ref={selected === number ? openPanel : undefined}
          className={`meaning-panel glass mt-4.5 scroll-my-4 flex-wrap items-center gap-7 p-6 md:px-8 md:py-7 ${selected === number ? "flex animate-rise" : "hidden"}`}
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
        </div>
      ))}
    </>
  );
}
