"use client";

import { useState } from "react";
import type { Meaning } from "@/i18n/meanings";

const THEMES = [
  { id: "gold", color: "#f2b544" },
  { id: "rose", color: "#f59bb0" },
  { id: "teal", color: "#6fe0d2" },
] as const;

type Theme = (typeof THEMES)[number]["id"];

type Props = {
  value: number;
  meaning: Meaning;
  /** The calculator's address. Never the report's: that holds a name and birth date. */
  url: string;
  labels: Record<
    | "title"
    | "intro"
    | "cardTitle"
    | "findYours"
    | "colour"
    | Theme
    | "whatsapp"
    | "whatsappNote"
    | "message"
    | "copy"
    | "copied"
    | "copyFailed",
    string
  >;
};

export function ShareCard({ value, meaning, url, labels }: Props) {
  const [theme, setTheme] = useState<Theme>("gold");
  const [copyStatus, setCopyStatus] = useState("");

  async function copyLink() {
    try {
      await navigator.clipboard.writeText(url);
      setCopyStatus(labels.copied);
    } catch {
      setCopyStatus(labels.copyFailed);
    }
  }

  return (
    <div className="glass flex flex-col items-center gap-7 p-6 md:flex-row md:gap-6 md:p-9">
      <div className="flex flex-1 justify-center">
        <div className="story" data-theme={theme}>
          <span className="display text-[0.9375rem] font-bold text-ivory">AnkSutra</span>
          <span className="mt-4 max-w-full text-[0.8125rem] wrap-break-word text-mist">{labels.cardTitle}</span>
          <span className="display text-8xl leading-none! font-bold">{value}</span>
          <span className="text-[0.9375rem] font-semibold text-ivory">{meaning.title}</span>
          <span className="text-xs text-mist">{meaning.keywords}</span>
          <span className="mt-5 max-w-full text-[0.6875rem] wrap-break-word text-faint">{labels.findYours}</span>
        </div>
      </div>
      <div className="flex w-full min-w-0 flex-1 flex-col gap-3.5">
        <h2 className="display text-[1.625rem] font-semibold">{labels.title}</h2>
        <p className="text-[0.9375rem] text-mist">{labels.intro}</p>
        <div role="group" aria-label={labels.colour} className="flex gap-3">
          {THEMES.map(({ id, color }) => (
            <button
              key={id}
              type="button"
              aria-label={labels[id]}
              aria-pressed={theme === id}
              onClick={() => setTheme(id)}
              style={{ background: color }}
              className="size-11 cursor-pointer rounded-full border-3 border-night aria-pressed:border-ivory"
            />
          ))}
        </div>
        <a
          href={`https://wa.me/?text=${encodeURIComponent(`${labels.message} ${url}`)}`}
          target="_blank"
          rel="noopener noreferrer"
          className="cta mt-2"
        >
          {labels.whatsapp}
        </a>
        <p className="text-[0.8125rem] text-faint">{labels.whatsappNote}</p>
        <button type="button" onClick={copyLink} className="seg">
          {labels.copy}
        </button>
        <p role="status" className="min-h-6 text-sm break-all text-mist">
          {copyStatus}
        </p>
      </div>
    </div>
  );
}
