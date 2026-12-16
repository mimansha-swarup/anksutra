import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { headers } from "next/headers";
import { Calculator } from "@/components/calculator/calculator";
import { getCalculatorLabels } from "@/components/calculator/labels";
import { LoShuPanel } from "@/components/lo-shu/lo-shu-panel";
import { NumberCard } from "@/components/report/number-card";
import { Reveal, type WorkingLine } from "@/components/report/reveal";
import { Tabs } from "@/components/report/tabs";
import { ShareCard } from "@/components/share/share-card";
import { PageShell } from "@/components/site/page-shell";
import { getPersonalYears } from "@/i18n/personal-years";
import type { Locale } from "@/i18n/routing";
import { meaningHref, type Family, type SingleDigit } from "@/content/meanings";
import { getMeanings } from "@/i18n/meanings";
import {
  buildProfile,
  isMasterNumber,
  MAX_NAME_LENGTH,
  parseSystem,
  type CalendarDate,
  type NumberResult,
  type NumerologySystem,
} from "@/lib/numerology";
import { todayInIndia } from "@/lib/today";

export const dynamic = "force-dynamic";

/** The kind of meaning page each card links to. Soul Urge and Personality don't have their own. */
const CARD_FAMILY: Partial<Record<string, Family>> = {
  moolank: "moolank",
  nameNumber: "name-number",
};

type Query = Record<string, string | string[] | undefined>;
type Props = { params: Promise<{ locale: Locale }>; searchParams: Promise<Query> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "report" });
  // No name in the title: it would show up in shared tabs and link previews.
  return { title: t("metaTitle"), robots: { index: false }, referrer: "no-referrer" };
}

function first(value: string | string[] | undefined): string {
  return (Array.isArray(value) ? value[0] : value) ?? "";
}

function reportPath(name: string, birthDate: string, system: NumerologySystem): string {
  return `/report?${new URLSearchParams({ n: name, d: birthDate, s: system })}`;
}

function formatDate({ year, month, day }: CalendarDate, locale: Locale): string {
  return new Intl.DateTimeFormat(`${locale}-IN`, { dateStyle: "long", timeZone: "UTC" }).format(
    Date.UTC(year, month - 1, day),
  );
}

/** This site's own address, such as "https://anksutra.com". */
async function siteOrigin(): Promise<string> {
  const host = (await headers()).get("host") ?? "anksutra.com";
  const protocol = /^(localhost|127\.0\.0\.1|\[::1\])(:|$)/.test(host) ? "http" : "https";
  return `${protocol}://${host}`;
}

export default async function ReportPage({ params, searchParams }: Props) {
  const { locale } = await params;
  setRequestLocale(locale);
  const query = await searchParams;
  const name = first(query.n).slice(0, MAX_NAME_LENGTH + 1);
  const birthDate = first(query.d).slice(0, 20);
  const system = parseSystem(first(query.s));

  const t = await getTranslations({ locale, namespace: "report" });
  const labels = await getCalculatorLabels(locale);
  const path = reportPath(name, birthDate, system);
  const outcome = buildProfile({ name, birthDate, system, today: todayInIndia() });

  if (!outcome.ok) {
    return (
      <PageShell locale={locale} path={path}>
        <div className="wrap max-w-160 pt-5 pb-16">
          <h1 className="display mb-8 text-4xl font-bold md:text-5xl">{t("errorTitle")}</h1>
          <Calculator
            locale={locale}
            labels={labels}
            defaults={{ name, birthDate, system }}
            initialErrors={outcome.errors}
          />
        </div>
      </PageShell>
    );
  }

  const { profile } = outcome;
  const tNumbers = await getTranslations({ locale, namespace: "numbers" });
  const tShare = await getTranslations({ locale, namespace: "share" });
  const meanings = await getMeanings(locale);
  const tPage = await getTranslations({ locale, namespace: "meaningPage" });
  const moreLink = (family: Family | undefined, number: number | undefined) => {
    const href = family && number ? meaningHref(locale, family, number) : undefined;
    return href ? { href, label: tPage("readMore") } : undefined;
  };
  const bhagyank = profile.bhagyank.value;
  const bhagyankMeaning = meanings[bhagyank];
  const bhagyankLink = moreLink("bhagyank", bhagyank);
  const tYear = await getTranslations({ locale, namespace: "personalYearPage" });
  const yearMeaning = (await getPersonalYears(locale))[profile.personalYear.value - 1];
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

  const origin = await siteOrigin();
  const calculatorUrl = `${origin}/${locale}`;
  const firstName = profile.name.latin.split(" ")[0];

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

  const share = (
    <ShareCard
      locale={locale}
      firstName={firstName}
      value={bhagyank as SingleDigit}
      meaning={bhagyankMeaning}
      url={calculatorUrl}
      labels={{
        title: tShare("title"),
        intro: tShare("intro"),
        cardNumber: tShare("cardNumber", { number: bhagyank }),
        findYours: tShare("findYours", { host: new URL(origin).host }),
        colour: tShare("colour"),
        gold: tShare("gold"),
        rose: tShare("rose"),
        teal: tShare("teal"),
        whatsapp: tShare("whatsapp"),
        whatsappNote: tShare("whatsappNote"),
        message: tShare("message", { value: bhagyank, title: bhagyankMeaning.title }),
        download: tShare("download"),
        copy: tShare("copy"),
        copied: tShare("copied"),
        copyFailed: tShare("copyFailed", { url: calculatorUrl }),
      }}
    />
  );

  return (
    // Links back to this profile end in #profile, which skips the reveal.
    <PageShell locale={locale} path={`${path}#profile`}>
      <Reveal title={t("calculating")} skip={t("skip")} value={bhagyank} lines={working} />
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
                <a href="#change" className="text-gold underline underline-offset-4 hover:text-gold-bright">
                  {t("changeSpelling")}
                </a>
              </p>
            )}
          </div>
          <div className="flex flex-wrap gap-2.5">
            {(["chaldean", "pythagorean"] as const).map((option) => (
              <a
                key={option}
                href={`/${locale}${reportPath(name, birthDate, option)}#profile`}
                aria-current={option === system ? "true" : undefined}
                className="seg"
              >
                {labels[option]}
              </a>
            ))}
            <a href="#change" className="seg">
              {t("edit")}
            </a>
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
              { id: "lo-shu", label: t("tabLoShu"), panel: <LoShuPanel locale={locale} grid={profile.loShu} /> },
              { id: "share", label: t("tabShare"), panel: share },
            ]}
          />
        </section>

        <section id="change" aria-label={t("edit")} className="wrap max-w-160 scroll-mt-8 pt-14 pb-20">
          <Calculator
            locale={locale}
            labels={{ ...labels, title: t("edit") }}
            defaults={{ name: profile.name.latin, birthDate, system }}
          />
        </section>
      </div>
    </PageShell>
  );
}
