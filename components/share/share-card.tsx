"use client";

import { useState } from "react";
import type { SingleDigit } from "@/content/meanings/types";
import type { Meaning } from "@/i18n/meanings";
import type { Locale } from "@/i18n/routing";
import { CARD_THEMES, cardPath, THEME_COLORS, type CardTheme } from "@/lib/share-card";
import { Orbit } from "./orbit";

type Props = {
  locale: Locale;
  firstName: string;
  value: SingleDigit;
  meaning: Meaning;
  /** The calculator's address. Never the report's: that holds a name and birth date. */
  url: string;
  labels: Record<
    | "title"
    | "intro"
    | "cardNumber"
    | "findYours"
    | "colour"
    | CardTheme
    | "whatsapp"
    | "whatsappNote"
    | "message"
    | "download"
    | "copy"
    | "copied"
    | "copyFailed",
    string
  >;
};

export function ShareCard({ locale, firstName, value, meaning, url, labels }: Props) {
  const [theme, setTheme] = useState<CardTheme>("gold");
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
          <span className="display mt-1 max-w-full text-2xl leading-tight! font-bold wrap-anywhere text-ivory">
            {firstName}
          </span>
          <span className="text-[0.6875rem] text-mist">{labels.cardNumber}</span>
          <span className="relative my-1 flex size-36 flex-none items-center justify-center">
            <Orbit size={144} lit={value} color={THEME_COLORS[theme]} />
            <span className="display text-7xl leading-none! font-bold">{value}</span>
          </span>
          <span className="display text-base font-bold">{meaning.title}</span>
          <span className="text-[0.6875rem] text-mist">{meaning.keywords}</span>
          <span className="mt-1 max-w-full text-[0.625rem] wrap-break-word text-faint">{labels.findYours}</span>
        </div>
      </div>
      <div className="flex w-full min-w-0 flex-1 flex-col gap-3.5">
        <h2 className="display text-[1.625rem] font-semibold">{labels.title}</h2>
        <p className="text-[0.9375rem] text-mist">{labels.intro}</p>
        <div role="group" aria-label={labels.colour} className="flex gap-3">
          {CARD_THEMES.map((id) => (
            <button
              key={id}
              type="button"
              aria-label={labels[id]}
              aria-pressed={theme === id}
              onClick={() => setTheme(id)}
              style={{ background: THEME_COLORS[id] }}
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
        <a
          href={cardPath("story", { name: firstName, number: value, theme, locale })}
          download={`anksutra-bhagyank-${value}.png`}
          className="seg"
        >
          {labels.download}
        </a>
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
