import { useTranslations } from "next-intl";
import { useRef, useState } from "react";
import type { Meaning } from "@/i18n/meanings";
import { CARD_THEMES, THEME_COLORS, type CardTheme } from "./themes";
import { drawCard } from "./draw-card";
import { Orbit } from "./orbit";

type Props = {
  firstName: string;
  value: number;
  meaning: Meaning;
  /** The calculator's address. Never the report's: that holds a name and birth date. */
  url: string;
};

export function ShareCard({ firstName, value, meaning, url }: Props) {
  const t = useTranslations("share");
  const [theme, setTheme] = useState<CardTheme>("gold");
  const [status, setStatus] = useState("");
  const brandRef = useRef<HTMLSpanElement>(null);
  const label = t("cardNumber", { number: value });
  const findYours = t("findYours", { host: new URL(url).host });
  const message = t("message", { value, title: meaning.title });

  async function copyLink() {
    try {
      await navigator.clipboard.writeText(url);
      setStatus(t("copied"));
    } catch {
      setStatus(t("copyFailed", { url }));
    }
  }

  async function download() {
    setStatus("");
    try {
      const { fontFamily } = getComputedStyle(brandRef.current!);
      const text = { name: firstName, number: value, label, title: meaning.title, keywords: meaning.keywords, findYours };
      const link = document.createElement("a");
      link.href = URL.createObjectURL(await drawCard(text, theme, fontFamily));
      link.download = `anksutra-bhagyank-${value}.png`;
      link.click();
      // Safari reads the file a moment after the click.
      setTimeout(() => URL.revokeObjectURL(link.href), 60_000);
    } catch {
      setStatus(t("downloadFailed"));
    }
  }

  return (
    <div className="glass flex flex-col items-center gap-7 p-6 md:flex-row md:gap-6 md:p-9">
      <div className="flex flex-1 justify-center">
        <div className="story" data-theme={theme}>
          <span ref={brandRef} className="display text-[0.9375rem] font-bold text-ivory">
            AnkSutra
          </span>
          <span className="display mt-1 max-w-full text-2xl leading-tight! font-bold wrap-anywhere text-ivory">
            {firstName}
          </span>
          <span className="text-[0.6875rem] text-mist">{label}</span>
          <span className="relative my-1 flex size-36 flex-none items-center justify-center">
            <Orbit size={144} lit={value} color={THEME_COLORS[theme]} />
            <span className="display text-7xl leading-none! font-bold">{value}</span>
          </span>
          <span className="display text-base font-bold">{meaning.title}</span>
          <span className="text-[0.6875rem] text-mist">{meaning.keywords}</span>
          <span className="mt-1 max-w-full text-[0.625rem] wrap-break-word text-faint">{findYours}</span>
        </div>
      </div>
      <div className="flex w-full min-w-0 flex-1 flex-col gap-3.5">
        <h2 className="display text-[1.625rem] font-semibold">{t("title")}</h2>
        <p className="text-[0.9375rem] text-mist">{t("intro")}</p>
        <div role="group" aria-label={t("colour")} className="flex gap-3">
          {CARD_THEMES.map((id) => (
            <button
              key={id}
              type="button"
              aria-label={t(id)}
              aria-pressed={theme === id}
              onClick={() => setTheme(id)}
              style={{ background: THEME_COLORS[id] }}
              className="size-11 cursor-pointer rounded-full border-3 border-night aria-pressed:border-ivory"
            />
          ))}
        </div>
        <a
          href={`https://wa.me/?text=${encodeURIComponent(`${message} ${url}`)}`}
          target="_blank"
          rel="noopener noreferrer"
          className="cta mt-2"
        >
          {t("whatsapp")}
        </a>
        <p className="text-[0.8125rem] text-faint">{t("whatsappNote")}</p>
        <button type="button" onClick={download} className="seg">
          {t("download")}
        </button>
        <button type="button" onClick={copyLink} className="seg">
          {t("copy")}
        </button>
        <p role="status" className="min-h-6 text-sm break-all text-mist">
          {status}
        </p>
      </div>
    </div>
  );
}
