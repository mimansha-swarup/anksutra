import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { GridForm, PlaneCard, Reading, YourGridProvider } from "@/components/lo-shu/your-grid";
import { LoShuSquare } from "@/components/report/lo-shu-square";
import { JsonLd } from "@/components/site/json-ld";
import { PageShell } from "@/components/site/page-shell";
import { getLoShuContent, READING_KEYS } from "@/content/lo-shu";
import type { Locale } from "@/i18n/routing";
import { FACTS_FIRST_YEAR, FACTS_LAST_YEAR, loShuFacts } from "@/lib/number-facts";
import { LO_SHU_PLANES, loShuGrid, type LoShuPlaneId } from "@/lib/numerology";
import { absoluteUrl, languageAlternates } from "@/lib/site";

export const dynamic = "force-static";

const PATH = "/lo-shu-grid";
const DIGITS = [1, 2, 3, 4, 5, 6, 7, 8, 9] as const;
const FAQ = ["full", "zero", "after2000", "method", "remedy"] as const;
/** The date worked through in `stepDate`, `stepMoolank` and `stepBhagyank`. */
const EXAMPLE = { year: 1995, month: 8, day: 15 };
/** Eight digits in a date, plus Moolank and Bhagyank. */
const MAX_COUNT = 10;

type Props = { params: Promise<{ locale: Locale }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "loShuPage" });
  const title = t("metaTitle");
  const description = t("metaDescription");
  const url = absoluteUrl(`/${locale}${PATH}`);
  return {
    title,
    description,
    alternates: { canonical: url, languages: languageAlternates(PATH) },
    openGraph: { type: "website", siteName: "AnkSutra", title, description, url },
  };
}

export default async function LoShuGridPage({ params }: Props) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations({ locale, namespace: "loShuPage" });
  const tGrid = await getTranslations({ locale, namespace: "grid" });
  const tErrors = await getTranslations({ locale, namespace: "errors" });
  const tPage = await getTranslations({ locale, namespace: "meaningPage" });
  const content = getLoShuContent(locale);
  const facts = loShuFacts();
  const planeIds = Object.keys(LO_SHU_PLANES) as LoShuPlaneId[];
  const years = { from: String(FACTS_FIRST_YEAR), to: String(FACTS_LAST_YEAR) };
  const faq = FAQ.map((key) => ({ q: t(`faq.${key}.q`), a: t(`faq.${key}.a`, years) }));

  const heading = "display text-3xl font-semibold md:text-[2.375rem]";
  const readingLabel = (digit: number, times: number) => {
    if (times === 0) return tGrid("noDigit", { digit });
    const repeated = String(digit).repeat(times);
    return times === 4 ? tGrid("orMore", { digits: repeated }) : repeated;
  };

  return (
    <PageShell locale={locale} path={PATH}>
      <JsonLd
        data={{
          "@type": "BreadcrumbList",
          itemListElement: [
            { "@type": "ListItem", position: 1, name: tPage("home"), item: absoluteUrl(`/${locale}`) },
            { "@type": "ListItem", position: 2, name: t("title") },
          ],
        }}
      />
      <JsonLd
        data={{
          "@type": "FAQPage",
          inLanguage: `${locale}-IN`,
          mainEntity: faq.map(({ q, a }) => ({
            "@type": "Question",
            name: q,
            acceptedAnswer: { "@type": "Answer", text: a },
          })),
        }}
      />
      <YourGridProvider>
        <section className="wrap grid items-center gap-8 pt-5 pb-14 md:pt-10 md:pb-20 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)] lg:gap-14">
          <div>
            <h1 className="display text-[2.75rem] font-bold md:text-6xl">{t("title")}</h1>
            <p className="mt-5 max-w-[60ch] text-mist md:text-lg">{t("intro")}</p>
            <p className="mt-4 max-w-[60ch] text-mist md:text-lg">{t("origin")}</p>
            <noscript>
              <p className="mt-5">
                {t("noScript")}{" "}
                <a href={`/${locale}`} className="link">
                  {tPage("cta")}
                </a>
              </p>
            </noscript>
          </div>
          <GridForm
            labels={{
              birthDate: t("birthDate"),
              privacy: t("privacy"),
              square: t("square"),
              yourGrid: tGrid("title"),
              missing: t("missing"),
              noneMissing: t("noneMissing"),
              completePlanes: t("completePlanes"),
              noCompletePlanes: t("noCompletePlanes"),
              seeReadings: t("seeReadings"),
              counts: Array.from({ length: MAX_COUNT + 1 }, (_, count) => tGrid("count", { count })),
              planes: Object.fromEntries(planeIds.map((id) => [id, content.planes[id].name])) as Record<LoShuPlaneId, string>,
              errors: {
                empty: tErrors("birthDate.empty"),
                invalid: tErrors("birthDate.invalid"),
                tooEarly: tErrors("birthDate.tooEarly"),
                future: tErrors("birthDate.future"),
              },
            }}
          />
        </section>

        <section className="border-y border-band-line bg-band py-12 md:py-18">
          <div className="wrap grid items-center gap-8 md:grid-cols-[minmax(0,1fr)_17rem] md:gap-14">
            <div>
              <h2 className={heading}>{t("stepsTitle")}</h2>
              <p className="mt-3 text-mist">{t("stepsIntro")}</p>
              <ol className="mt-5 flex max-w-[65ch] list-decimal flex-col gap-3 pl-5 marker:font-semibold marker:text-gold">
                {(["stepDate", "stepMoolank", "stepBhagyank", "stepPlace"] as const).map((key) => (
                  <li key={key} className="pl-1.5">
                    {t(key)}
                  </li>
                ))}
              </ol>
            </div>
            <div className="mx-auto w-68 max-w-full">
              <LoShuSquare
                grid={loShuGrid(EXAMPLE)}
                caption={t("exampleCaption")}
                describeCell={(digit, count) => tGrid("cell", { digit, count })}
              />
            </div>
          </div>
        </section>

        <section id="planes" className="wrap pt-14 md:pt-20">
          <h2 className={heading}>{t("planesTitle")}</h2>
          <p className="mt-3 max-w-[65ch] text-mist">{t("planesIntro", years)}</p>
          {/* Three across, so rows, columns and diagonals each get a line of their own. */}
          <ul className="mt-7 grid gap-4.5 md:grid-cols-2 lg:grid-cols-3">
            {planeIds.map((id) => {
              const { name, about, complete, empty } = content.planes[id];
              return (
                <PlaneCard
                  key={id}
                  id={id}
                  name={name}
                  statuses={[
                    tGrid("status.empty", { count: 0 }),
                    tGrid("status.partial", { count: 1 }),
                    tGrid("status.partial", { count: 2 }),
                    tGrid("status.complete", { count: 3 }),
                  ]}
                >
                  <p className="mt-4 text-sm text-dim">{about}</p>
                  <dl className="mt-3 flex flex-col gap-3 text-[0.9375rem]">
                    <div>
                      <dt className="font-semibold">{t("whenComplete")}</dt>
                      <dd className="mt-0.5 text-mist">{complete}</dd>
                    </div>
                    <div>
                      <dt className="font-semibold">{t("whenEmpty")}</dt>
                      <dd className="mt-0.5 text-mist">{empty}</dd>
                    </div>
                  </dl>
                  <p className="mt-3.5 text-sm text-gold">
                    {t("planeShare", { percent: Math.round(facts.planePercent[id]) })}
                  </p>
                </PlaneCard>
              );
            })}
          </ul>
        </section>

        <section id="numbers" className="wrap scroll-mt-4 pt-14 md:pt-20">
          <h2 className={heading}>{t("numbersTitle")}</h2>
          <p className="mt-3 max-w-[65ch] text-mist">{t("numbersIntro")}</p>
          <ul className="mt-7 grid gap-4.5 md:grid-cols-2">
            {DIGITS.map((digit) => (
              <li key={digit} id={`number-${digit}`} className="glass scroll-mt-6 rounded-[1.25rem] p-6">
                <div className="flex items-center gap-4">
                  <p aria-hidden="true" className="display text-5xl leading-none! font-bold text-gold">
                    {digit}
                  </p>
                  <h3 className="display text-lg font-semibold">
                    <span className="sr-only">{digit}: </span>
                    {content.digits[digit].theme}
                  </h3>
                </div>
                <dl className="mt-4 flex flex-col gap-1.5 text-[0.9375rem]">
                  {READING_KEYS.map((key, times) => (
                    <Reading
                      key={key}
                      digit={digit}
                      times={times}
                      label={readingLabel(digit, times)}
                      yours={tGrid("yours")}
                    >
                      {content.digits[digit].readings[key]}
                    </Reading>
                  ))}
                </dl>
              </li>
            ))}
          </ul>
        </section>
      </YourGridProvider>

      <div className="wrap grid items-start gap-10 py-14 md:py-20 lg:grid-cols-[minmax(0,1fr)_22rem] lg:gap-16">
        <section className="max-w-[65ch]">
          <h2 className={heading}>{tPage("faq")}</h2>
          <dl className="mt-6 flex flex-col gap-6">
            {faq.map(({ q, a }) => (
              <div key={q}>
                <dt className="font-semibold">{q}</dt>
                <dd className="mt-1.5 text-mist">{a}</dd>
              </div>
            ))}
          </dl>
        </section>
        <section className="glass p-6">
          <h2 className="display text-xl font-semibold">{tPage("ctaTitle")}</h2>
          <p className="mt-2 mb-5 text-[0.9375rem] text-mist">{tPage("ctaBody")}</p>
          <a href={`/${locale}`} className="cta">
            {tPage("cta")}
          </a>
        </section>
      </div>
    </PageShell>
  );
}
