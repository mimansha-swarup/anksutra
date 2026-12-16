import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { YearFinder } from "@/components/personal-year/year-finder";
import { Breadcrumb } from "@/components/site/breadcrumb";
import { Faq } from "@/components/site/faq";
import { PageShell } from "@/components/site/page-shell";
import { getPersonalYears } from "@/i18n/personal-years";
import type { Locale } from "@/i18n/routing";
import { absoluteUrl, languageAlternates } from "@/lib/site";

export const dynamic = "force-static";

const PATH = "/personal-year";
const FAQ = ["when", "universal", "step", "true"] as const;

type Props = { params: Promise<{ locale: Locale }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "personalYearPage" });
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

export default async function PersonalYearOverview({ params }: Props) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations({ locale, namespace: "personalYearPage" });
  const tPage = await getTranslations({ locale, namespace: "meaningPage" });
  const tErrors = await getTranslations({ locale, namespace: "errors" });
  const years = await getPersonalYears(locale);
  const heading = "display text-3xl font-semibold md:text-[2.375rem]";

  return (
    <PageShell locale={locale} path={PATH}>
      <div className="wrap">
        <Breadcrumb locale={locale} trail={[{ name: t("title") }]} />
      </div>
      <section className="wrap grid items-start gap-8 pt-3 pb-14 md:pb-20 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)] lg:gap-14">
        <div className="lg:pt-14">
          <h1 className="display text-[2.75rem] font-bold md:text-6xl">{t("title")}</h1>
          <p className="mt-5 max-w-[60ch] text-mist md:text-lg">{t("intro")}</p>
          <p className="mt-4 max-w-[60ch] text-mist md:text-lg">{t("howTo")}</p>
          <noscript>
            <p className="mt-5">
              {t("noScript")}{" "}
              <a href={`/${locale}`} className="link">
                {tPage("cta")}
              </a>
            </p>
          </noscript>
        </div>
        <YearFinder
          years={years}
          labels={{
            birthDate: t("birthDate"),
            privacy: t("privacy"),
            errors: {
              empty: tErrors("birthDate.empty"),
              invalid: tErrors("birthDate.invalid"),
              tooEarly: tErrors("birthDate.tooEarly"),
              future: tErrors("birthDate.future"),
            },
            ring: t("ring"),
            ringHint: t("ringHint"),
            // Filled in by the browser, which knows the date.
            current: t.raw("current"),
            nextStart: t.raw("nextStart"),
            readMore: tPage("readMore"),
          }}
        />
      </section>

      <section className="wrap">
        <h2 className={heading}>{t("yearsTitle")}</h2>
        <ol className="mt-8 grid gap-x-14 md:grid-cols-2">
          {years.map(({ number, title, about, href, hasPage }) => (
            <li key={number} id={`year-${number}`} className="flex scroll-mt-6 gap-6 border-t border-tile-line py-7">
              <p className="display w-11 flex-none text-6xl leading-none! font-bold text-gold">{number}</p>
              <div className="min-w-0">
                <h3 className="display text-xl font-semibold">{title}</h3>
                <p className="mt-2 text-mist">{about}</p>
                {hasPage && (
                  <a
                    href={href}
                    aria-label={`${tPage("readMore")}: ${t("name", { number })}`}
                    className="link mt-1 inline-flex min-h-11 items-center text-[0.9375rem] font-semibold"
                  >
                    {tPage("readMore")}
                  </a>
                )}
              </div>
            </li>
          ))}
        </ol>
      </section>

      <section className="wrap py-14 md:py-20">
        <Faq
          locale={locale}
          title={tPage("faq")}
          headingClass={heading}
          items={FAQ.map((key) => ({ q: t(`faq.${key}.q`), a: t(`faq.${key}.a`) }))}
        />
      </section>
    </PageShell>
  );
}
