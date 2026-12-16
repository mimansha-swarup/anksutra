"use client";

import { useTranslations } from "next-intl";
import { useRef } from "react";
import { Calculator } from "@/components/calculator/calculator";
import type { CalculatorLabels } from "@/components/calculator/labels";
import { LoShuPanel } from "@/components/lo-shu/lo-shu-panel";
import { ShareCard } from "@/components/share/share-card";
import type { LoShuContent } from "@/content/lo-shu/types";
import type { Family } from "@/content/meanings/types";
import type { Meaning } from "@/i18n/meanings";
import type { getPersonalYears } from "@/i18n/personal-years";
import type { Locale } from "@/i18n/routing";
import { buildProfile, isMasterNumber, type CalendarDate, type NumberResult } from "@/lib/numerology";
import { reportHref } from "@/lib/report-link";
import { todayInIndia } from "@/lib/today";
import { NumberCard } from "./number-card";
import { Reveal, type WorkingLine } from "./reveal";
import { Tabs } from "./tabs";
import { markSeen, useReport } from "./use-report";

/** The kind of meaning page each card links to. Soul Urge and Personality don't have their own. */
const CARD_FAMILY: Partial<Record<string, Family>> = {
  moolank: "moolank",
  nameNumber: "name-number",
};

type Props = {
  locale: Locale;
  labels: CalculatorLabels;
  meanings: Record<number, Meaning>;
  years: Awaited<ReturnType<typeof getPersonalYears>>;
  loShu: LoShuContent;
  /** Addresses of the meaning pages that exist in this language. */
  links: Record<Family, Partial<Record<number, string>>>;
};

function formatDate({ year, month, day }: CalendarDate, locale: Locale): string {
  return new Intl.DateTimeFormat(`${locale}-IN`, { dateStyle: "long", timeZone: "UTC" }).format(
    Date.UTC(year, month - 1, day),
  );
}

/** The whole profile, worked out in the browser from the details after "#" in the address. */
export function ReportView({ locale, labels, meanings, years, loShu, links }: Props) {
  const t = useTranslations("report");
  const tNumbers = useTranslations("numbers");
  const tPage = useTranslations("meaningPage");
  const tYear = useTranslations("personalYearPage");
  const editRef = useRef<HTMLElement>(null);
  const report = useReport();

  if (!report) {
    return (
      <div className="wrap min-h-[70vh] pt-6">
        <h1 className="sr-only">{t("loading")}</h1>
        <noscript>
          <p className="text-lg">{t("noScript")}</p>
        </noscript>
      </div>
    );
  }

  const { name, birthDate, system } = report;
  const outcome = buildProfile({ name, birthDate, system, today: todayInIndia() });
  if (!outcome.ok) {
    return (
      <div className="wrap max-w-160 pt-5 pb-16">
        <h1 className="display mb-8 text-4xl font-bold md:text-5xl">{t("errorTitle")}</h1>
        <Calculator
          key={report.address}
          locale={locale}
          labels={labels}
          defaults={{ name, birthDate, system }}
          initialErrors={outcome.errors}
        />
      </div>
    );
  }

  const { profile } = outcome;
  const moreLink = (family: Family | undefined, number: number | undefined) => {
    const href = family && number ? links[family][number] : undefined;
    return href ? { href, label: tPage("readMore") } : undefined;
  };
  const bhagyank = profile.bhagyank.value;
  const bhagyankMeaning = meanings[bhagyank];
  const bhagyankLink = moreLink("bhagyank", bhagyank);
  const yearMeaning = years[profile.personalYear.value - 1];
  const masterText = (result: NumberResult | null) =>
    result && isMasterNumber(result.value) ? t("master", { value: result.value }) : undefined;

  const { day, month, year } = profile.birthDate;
  const pad = (n: number) => String(n).padStart(2, "0");
  const working: WorkingLine[] = [
    { label: t("stepDate"), value: `${pad(day)} · ${pad(month)} · ${year}` },
    ...profile.bhagyank.steps.map((step, i) => ({
      label: i === 0 ? t("stepAdd") : t("stepAgain"),
      value: `${step.terms.map((term) => term.label).join("+")} = ${step.total}`,
    })),
    { label: t("stepDone"), value: String(bhagyank) },
  ];

  function editDetails() {
    editRef.current?.scrollIntoView();
    editRef.current?.querySelector("input")?.focus({ preventScroll: true });
  }

  const coreNumbers = (
    <>
      <h2 className="sr-only">{t("tabCore")}</h2>
      <ul className="grid gap-4.5 md:grid-cols-2 lg:grid-cols-3">
        {(["moolank", "nameNumber", "soulUrge", "personality"] as const).map((key) => (
          <NumberCard
            key={key}
            name={tNumbers(key)}
            from={tNumbers(`from.${key}`)}
            result={profile[key]}
            meaning={profile[key] ? meanings[profile[key].value] : undefined}
            more={moreLink(CARD_FAMILY[key], profile[key]?.value)}
            emptyText={t("noLetters")}
            masterText={masterText(profile[key])}
          />
        ))}
        <NumberCard
          name={tNumbers("personalYear", { year: String(profile.year) })}
          result={profile.personalYear}
          meaning={yearMeaning}
          more={{ href: yearMeaning.href, label: yearMeaning.hasPage ? tPage("readMore") : tYear("ring") }}
          emptyText=""
        />
      </ul>
    </>
  );

  return (
    <>
      {!report.seen && (
        <Reveal
          key={report.address}
          title={t("calculating")}
          skip={t("skip")}
          value={bhagyank}
          lines={working}
          onDone={() => markSeen(locale)}
        />
      )}
      <div id="profile" className="scroll-mt-32">
        <section className="wrap flex flex-wrap items-end justify-between gap-5 pt-6">
          <div className="min-w-0">
            <p className="kicker">{t("kicker")}</p>
            <h1 className="display mt-2.5 text-[2.75rem] font-bold wrap-anywhere md:text-[3.5rem]">
              {profile.name.latin}
            </h1>
            <p className="mt-2 text-[1.0625rem] text-mist">
              {formatDate(profile.birthDate, locale)} · {labels[system]}
            </p>
            {profile.name.transliterated && (
              <p className="mt-1 text-[0.9375rem] text-dim">
                {t("readAs", { name: profile.name.latin })}{" "}
                <button type="button" onClick={editDetails} className="link cursor-pointer">
                  {t("changeSpelling")}
                </button>
              </p>
            )}
          </div>
          <div className="flex flex-wrap gap-2.5">
            {(["chaldean", "pythagorean"] as const).map((option) => (
              <a
                key={option}
                href={reportHref(locale, { name, birthDate, system: option }, { seen: true })}
                aria-current={option === system ? "true" : undefined}
                className="seg"
              >
                {labels[option]}
              </a>
            ))}
            <button type="button" onClick={editDetails} className="seg">
              {t("edit")}
            </button>
          </div>
        </section>

        <section className="wrap mt-8 grid gap-6 lg:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)]">
          <div className="glass relative flex flex-wrap items-center gap-10 overflow-hidden p-6 md:p-10">
            <div className="glow -top-35 -left-35 size-105" />
            <div className="relative m-4.5 flex size-42.5 flex-none flex-col items-center justify-center rounded-full bg-[radial-gradient(circle,#2a2140,#140f27)]">
              <div className="orbit" />
              <p className="display text-[4.75rem] leading-none! font-bold text-gold">{bhagyank}</p>
              <p className="mt-1 text-[0.8125rem] text-dim">{tNumbers("bhagyank")}</p>
            </div>
            <div className="relative min-w-0 flex-[1_1_15rem]">
              <h2 className="display text-3xl font-semibold">{bhagyankMeaning.title}</h2>
              <p className="mt-1.5 text-sm text-gold">{bhagyankMeaning.keywords}</p>
              <p className="mt-3 text-mist">{bhagyankMeaning.about}</p>
              {bhagyankLink && (
                <a
                  href={bhagyankLink.href}
                  aria-label={`${bhagyankLink.label}: ${tNumbers("bhagyank")}`}
                  className="link mt-1.5 inline-flex min-h-11 items-center font-semibold"
                >
                  {bhagyankLink.label}
                </a>
              )}
            </div>
          </div>
          <div className="glass p-6 md:p-8">
            <h2 className="display text-xl font-semibold">{t("howGot", { value: bhagyank })}</h2>
            <ol className="working mt-4.5 flex flex-col gap-3">
              {working.map((line, i) => (
                <li
                  key={i}
                  className="flex items-baseline justify-between gap-3 border-b border-tile-line pb-3 last:border-0 last:pb-0"
                >
                  <span className="text-sm text-dim">{line.label}</span>
                  <span className="text-right font-display">{line.value}</span>
                </li>
              ))}
            </ol>
          </div>
        </section>

        <section className="wrap pt-11">
          <Tabs
            label={t("tabsLabel")}
            tabs={[
              { id: "core", label: t("tabCore"), panel: coreNumbers },
              { id: "lo-shu", label: t("tabLoShu"), panel: <LoShuPanel locale={locale} grid={profile.loShu} content={loShu} /> },
              { id: "share", label: t("tabShare"), panel: (
                  <ShareCard
                    firstName={profile.name.latin.split(" ")[0]}
                    value={bhagyank}
                    meaning={bhagyankMeaning}
                    url={`${window.location.origin}/${locale}`}
                  />
                ) },
            ]}
          />
        </section>

        <section ref={editRef} aria-label={t("edit")} className="wrap max-w-160 scroll-mt-8 pt-14 pb-20">
          <Calculator
            key={report.address}
            locale={locale}
            labels={{ ...labels, title: t("edit") }}
            defaults={{ name: profile.name.latin, birthDate, system }}
          />
        </section>
      </div>
    </>
  );
}
