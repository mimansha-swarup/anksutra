import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { notFound } from "next/navigation";
import type { ReactNode } from "react";
import { JsonLd } from "@/components/site/json-ld";
import { PageShell } from "@/components/site/page-shell";
import {
  allMeaningPaths,
  COMPATIBLE,
  FAMILIES,
  familyNumbers,
  getMeaningPage,
  MEANING_LOCALES,
  meaningHref,
  singleDigit,
  type Family,
  type MeaningNumber,
} from "@/content/meanings";
import { getMeanings } from "@/i18n/meanings";
import type { Locale } from "@/i18n/routing";
import { reduceNumber, type CalendarDate, type Step } from "@/lib/numerology";
import {
  exampleBirthDate,
  exampleNames,
  FACTS_FIRST_YEAR,
  FACTS_LAST_YEAR,
  lifePathFacts,
  moolankDays,
} from "@/lib/number-facts";
import { absoluteUrl } from "@/lib/site";

export type MeaningPageProps = { params: Promise<{ locale: Locale; n: string }> };

export function meaningParams(family: Family) {
  return allMeaningPaths()
    .filter((path) => path.family === family)
    .map(({ locale, number }) => ({ locale, n: String(number) }));
}

/** Null unless the address is exactly a page we have: "/moolank/05" and "/moolank/11" aren't. */
async function load(family: Family, { params }: MeaningPageProps) {
  const { locale, n } = await params;
  const number = familyNumbers(family).find((known) => String(known) === n);
  const page = number && getMeaningPage(locale, family, number);
  return page ? { locale, number, page } : null;
}

export async function meaningMetadata(family: Family, props: MeaningPageProps): Promise<Metadata> {
  const found = await load(family, props);
  if (!found) return {};
  const { locale, number, page } = found;
  const t = await getTranslations({ locale, namespace: "meaningPage" });
  const { title } = (await getMeanings(locale))[number];
  const url = absoluteUrl(`/${locale}/${family}/${number}`);
  const metaTitle = t("metaTitle", { name: t(`family.${family}`, { number }), title });
  return {
    title: metaTitle,
    description: page.text.description,
    alternates: { canonical: url },
    openGraph: { type: "article", siteName: "AnkSutra", title: metaTitle, description: page.text.description, url },
  };
}

export async function MeaningPage({ family, ...props }: MeaningPageProps & { family: Family }) {
  const found = await load(family, props);
  if (!found) notFound();
  const { locale, number, page } = found;
  const { text } = page;
  setRequestLocale(locale);
  const t = await getTranslations({ locale, namespace: "meaningPage" });
  const { title, planet, keywords } = (await getMeanings(locale))[number];
  const shortName = t(`familyShort.${family}`, { number });
  const homeHref = `/${locale}`;

  return (
    <PageShell
      locale={locale}
      // Languages without this page go to the number tiles on their home page.
      path={(other) => (MEANING_LOCALES.includes(other) ? `/${family}/${number}` : "#numbers")}
    >
      <JsonLd
        data={{
          "@type": "BreadcrumbList",
          itemListElement: [
            { "@type": "ListItem", position: 1, name: t("home"), item: absoluteUrl(homeHref) },
            { "@type": "ListItem", position: 2, name: shortName },
          ],
        }}
      />
      <JsonLd
        data={{
          "@type": "FAQPage",
          inLanguage: `${locale}-IN`,
          mainEntity: text.faq.map(({ q, a }) => ({
            "@type": "Question",
            name: q,
            acceptedAnswer: { "@type": "Answer", text: a },
          })),
        }}
      />
      <article className="wrap pb-16 md:pb-20">
        <nav aria-label={t("breadcrumb")} className="pt-2 text-sm text-dim">
          <ol className="flex flex-wrap items-center gap-2">
            <li>
              <a href={homeHref} className="link inline-flex min-h-11 items-center">
                {t("home")}
              </a>
            </li>
            <li aria-hidden="true">/</li>
            <li aria-current="page">{shortName}</li>
          </ol>
        </nav>

        <header className="flex flex-col gap-7 pt-5 md:flex-row md:items-center md:gap-14 md:pt-8">
          <div className="relative m-4.5 flex size-32 flex-none items-center justify-center rounded-full bg-[radial-gradient(circle,#2a2140,#140f27)] md:size-47.5">
            <div className="orbit" />
            <span aria-hidden="true" className="display text-6xl font-bold text-gold md:text-8xl">
              {number}
            </span>
          </div>
          <div className="min-w-0">
            <h1 className="display text-4xl font-bold md:text-[3.25rem]">
              {t("heading", { name: t(`family.${family}`, { number }), title })}
            </h1>
            <p className="mt-3 text-gold">{keywords}</p>
            <p className="mt-4 max-w-[65ch] text-mist md:text-lg">{text.intro}</p>
          </div>
        </header>

        <div className="mt-12 grid items-start gap-10 md:mt-16 lg:grid-cols-[minmax(0,1fr)_22rem] lg:gap-16">
          <div className="flex max-w-[65ch] flex-col gap-10">
            {(["strengths", "challenges", "work"] as const).map((key) => (
              <section key={key}>
                <h2 className="display text-2xl font-semibold">{t(key)}</h2>
                <p className="mt-3 text-mist">{text[key]}</p>
              </section>
            ))}
            <Working family={family} number={number} locale={locale} />
            <section>
              <h2 className="display text-2xl font-semibold">{t("faq")}</h2>
              <dl className="mt-5 flex flex-col gap-6">
                {text.faq.map(({ q, a }) => (
                  <div key={q}>
                    <dt className="font-semibold">{q}</dt>
                    <dd className="mt-1.5 text-mist">{a}</dd>
                  </div>
                ))}
              </dl>
            </section>
          </div>

          <aside className="flex flex-col gap-6 lg:sticky lg:top-6">
            <section className="glass p-6">
              <h2 className="display text-xl font-semibold">{t("facts")}</h2>
              <dl className="mt-4 flex flex-col gap-3 text-[0.9375rem]">
                {number < 10 && <Fact label={t("planet")}>{planet}</Fact>}
                <Fact label={t("luckyDays")}>{page.luckyDays.join(", ")}</Fact>
                <Fact label={t("luckyColours")}>{page.luckyColours.join(", ")}</Fact>
                <Fact label={t("getsOnWith")}>
                  <NumberLinks locale={locale} family={family} numbers={COMPATIBLE[number]} />
                </Fact>
              </dl>
              <p className="mt-4 text-[0.8125rem] text-faint">{t("traditions")}</p>
            </section>
            <section className="glass p-6">
              <h2 className="display text-xl font-semibold">{t("ctaTitle")}</h2>
              <p className="mt-2 mb-5 text-[0.9375rem] text-mist">{t("ctaBody")}</p>
              <a href={homeHref} className="cta">
                {t("cta")}
              </a>
            </section>
          </aside>
        </div>

        <nav aria-labelledby="related" className="mt-16 border-t border-band-line pt-10">
          <h2 id="related" className="display text-2xl font-semibold">
            {t("sameNumber", { number })}
          </h2>
          <ul className="mt-4 flex flex-wrap gap-2.5">
            {FAMILIES.filter((other) => other !== family).map((other) => {
              // A master number has no Moolank page, so this goes to the digit it reduces to.
              const target = other === "moolank" ? singleDigit(number) : number;
              return (
                <li key={other}>
                  <a href={meaningHref(locale, other, target)} className="seg">
                    {t(`familyShort.${other}`, { number: target })}
                  </a>
                </li>
              );
            })}
          </ul>
          <h2 className="display mt-10 mb-4 text-2xl font-semibold">{t(`otherNumbers.${family}`)}</h2>
          <NumberLinks locale={locale} family={family} numbers={familyNumbers(family).filter((n) => n !== number)} />
        </nav>
      </article>
    </PageShell>
  );
}

function Fact({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="border-b border-tile-line pb-3 last:border-0 last:pb-0">
      <dt className="text-sm text-dim">{label}</dt>
      <dd className="mt-0.5">{children}</dd>
    </div>
  );
}

type LinksProps = { locale: Locale; family: Family; numbers: readonly number[] };

async function NumberLinks({ locale, family, numbers }: LinksProps) {
  const t = await getTranslations({ locale, namespace: "meaningPage" });
  return (
    <ul className="flex flex-wrap gap-2">
      {numbers.map((number) => (
        <li key={number}>
          <a
            href={meaningHref(locale, family, number)}
            aria-label={t(`familyShort.${family}`, { number })}
            className="display flex size-11 items-center justify-center rounded-xl border border-field-line text-lg font-bold text-gold transition-colors hover:border-gold hover:bg-raised"
          >
            {number}
          </a>
        </li>
      ))}
    </ul>
  );
}

type WorkingProps = { locale: Locale; family: Family; number: MeaningNumber };

/** How people come to have this number, worked out by the calculator's own engine. */
async function Working({ locale, family, number }: WorkingProps) {
  const t = await getTranslations({ locale, namespace: "meaningPage" });
  const heading = (text: string) => <h2 className="display text-2xl font-semibold">{text}</h2>;
  const chip = "display rounded-xl border border-tile-line bg-tile px-4 py-2 text-lg";

  if (family === "moolank") {
    return (
      <section>
        {heading(t("dayWorking", { number }))}
        <p className="mt-3 text-mist">{t("dayExample", { number })}</p>
        <ul className="mt-4 flex flex-wrap gap-2.5">
          {moolankDays(number).map((day) => (
            <li key={day} className={chip}>
              {day < 10 ? day : `${day}: ${dayWorking(day)}`}
            </li>
          ))}
        </ul>
      </section>
    );
  }

  if (family === "name-number") {
    return (
      <section>
        {heading(t("nameWorking", { number }))}
        <ul className="mt-4 flex flex-wrap gap-2.5">
          {exampleNames(number).map(({ name, total }) => (
            <li key={name} className={chip}>
              {name} <span className="text-sm text-dim">{t("nameTotal", { total })}</span>
            </li>
          ))}
        </ul>
        <p className="mt-4 text-mist">{t("nameExample")}</p>
      </section>
    );
  }

  const { date, result } = exampleBirthDate(number);
  const { percent, totals } = lifePathFacts(number);
  const digit = singleDigit(number);
  const list = new Intl.ListFormat(`${locale}-IN`, { type: "disjunction" });
  return (
    <section>
      {heading(t("dateWorking", { number }))}
      <p className="mt-3 text-mist">{t("dateExample", { date: formatDate(date, locale) })}</p>
      <ol className="mt-4 flex flex-col gap-2">
        {result.steps.map((step, i) => (
          <li key={i} className={chip}>
            {formatStep(step)}
          </li>
        ))}
      </ol>
      <p className="mt-4 text-mist">
        {t("totals", { count: totals.length, totals: list.format(totals.map(String)) })}{" "}
        {t("share", {
          percent: percent.toFixed(1),
          from: String(FACTS_FIRST_YEAR),
          to: String(FACTS_LAST_YEAR),
          number,
        })}{" "}
        {digit !== number && t("bhagyank", { number, digit })}
      </p>
    </section>
  );
}

function formatStep({ terms, total }: Step): string {
  return `${terms.map((term) => term.label).join(" + ")} = ${total}`;
}

/** "2 + 9 = 11, 1 + 1 = 2" for the 29th. */
function dayWorking(day: number): string {
  return reduceNumber(day, { keepMasters: false }).steps.map(formatStep).join(", ");
}

function formatDate({ year, month, day }: CalendarDate, locale: Locale): string {
  return new Intl.DateTimeFormat(`${locale}-IN`, { dateStyle: "long", timeZone: "UTC" }).format(
    Date.UTC(year, month - 1, day),
  );
}
