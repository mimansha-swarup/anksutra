import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { notFound } from "next/navigation";
import { CycleRing } from "@/components/personal-year/cycle-ring";
import { Breadcrumb } from "@/components/site/breadcrumb";
import { Faq } from "@/components/site/faq";
import { PageShell } from "@/components/site/page-shell";
import { allPersonalYearPaths, getPersonalYear, personalYearHref } from "@/content/personal-year";
import { getPersonalYears } from "@/i18n/personal-years";
import type { Locale } from "@/i18n/routing";
import { personalYear } from "@/lib/numerology";
import { absoluteUrl } from "@/lib/site";

export const dynamic = "force-static";
export const dynamicParams = false;

export const generateStaticParams = () =>
  allPersonalYearPaths().map(({ locale, number }) => ({ locale, n: String(number) }));

type Props = { params: Promise<{ locale: Locale; n: string }> };

/** Null unless the address is exactly a page we have. */
async function load({ params }: Props) {
  const { locale, n } = await params;
  const found = allPersonalYearPaths().find((path) => path.locale === locale && String(path.number) === n);
  const text = found && getPersonalYear(locale, found.number);
  return text ? { locale, number: found.number, text } : null;
}

export async function generateMetadata(props: Props): Promise<Metadata> {
  const found = await load(props);
  if (!found) return {};
  const { locale, number, text } = found;
  const t = await getTranslations({ locale, namespace: "personalYearPage" });
  const title = t("yearMetaTitle", { number, title: t(`years.${number}.title`) });
  const url = absoluteUrl(`/${locale}/personal-year/${number}`);
  return {
    title,
    description: text.description,
    alternates: { canonical: url },
    openGraph: { type: "article", siteName: "AnkSutra", title, description: text.description, url },
  };
}

/** The birthday in the worked example, and the first calendar year it can use. */
const EXAMPLE = { year: 1995, month: 8, day: 15 };
const EXAMPLE_FROM = 2026;

/** The first year from 2026 that puts a 15 August birthday in this Personal Year. */
function workedExample(number: number) {
  for (let year = EXAMPLE_FROM; ; year++) {
    const { value, steps } = personalYear(EXAMPLE, year);
    if (value === number) return { year, lines: steps.map((s) => `${s.terms.map((x) => x.label).join(" + ")} = ${s.total}`) };
  }
}

export default async function PersonalYearPage(props: Props) {
  const found = await load(props);
  if (!found) notFound();
  const { locale, number, text } = found;
  setRequestLocale(locale);
  const t = await getTranslations({ locale, namespace: "personalYearPage" });
  const tPage = await getTranslations({ locale, namespace: "meaningPage" });
  const years = await getPersonalYears(locale);
  const { name, title } = years[number - 1];
  const example = workedExample(number);
  const heading = "display text-2xl font-semibold";

  return (
    <PageShell
      locale={locale}
      path={(other) => personalYearHref(other, number).slice(`/${other}`.length)}
    >
      <article className="wrap pb-16 md:pb-20">
        <Breadcrumb locale={locale} trail={[{ name: t("title"), path: "/personal-year" }, { name }]} />
        <header className="grid items-center gap-10 pt-5 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)] lg:gap-14">
          <div>
            <h1 className="display text-4xl font-bold md:text-[3.25rem]">
              {/* Keeps the "A" of "A fresh start" from being left at the end of a line. */}
              {tPage("heading", { name, title: title.replace(/^A /, "A\u00a0") })}
            </h1>
            <p className="mt-5 max-w-[60ch] text-mist md:text-lg">{text.intro}</p>
            <a href={`/${locale}/personal-year`} className="link mt-4 inline-flex min-h-11 items-center font-semibold">
              {t("findYours")}
            </a>
          </div>
          <CycleRing label={t("ring")} items={years} active={number}>
            <p aria-hidden="true" className="display text-8xl leading-none! font-bold text-gold">
              {number}
            </p>
          </CycleRing>
        </header>

        <div className="mt-14 grid gap-x-16 gap-y-11 md:mt-18 lg:grid-cols-2">
          <section>
            <h2 className={heading}>{t("favours")}</h2>
            <p className="mt-3 max-w-[65ch] text-mist">{text.favours}</p>
          </section>
          <section>
            <h2 className={heading}>{t("caution")}</h2>
            <p className="mt-3 max-w-[65ch] text-mist">{text.caution}</p>
          </section>
          <section>
            <h2 className={heading}>{t("reflect")}</h2>
            <ul className="display mt-4 flex max-w-[34ch] flex-col gap-4 text-xl leading-snug! text-gold">
              {text.reflect.map((question) => (
                <li key={question}>{question}</li>
              ))}
            </ul>
          </section>
          <section>
            <h2 className={heading}>{t("working")}</h2>
            <p className="mt-3 max-w-[65ch] text-mist">{t("example", { year: String(example.year) })}</p>
            <p className="display mt-3 text-xl">
              {example.lines.map((line) => (
                <span key={line} className="block">
                  {line}
                </span>
              ))}
            </p>
            <p className="mt-3 max-w-[65ch] text-mist">{t("exampleNext", { number, year: String(example.year + 9) })}</p>
          </section>
        </div>
        <div className="mt-14 border-t border-tile-line pt-11">
          <Faq locale={locale} title={tPage("faq")} headingClass={heading} items={text.faq} />
        </div>
      </article>
    </PageShell>
  );
}
