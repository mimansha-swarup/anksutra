import type { Metadata } from "next";
import { NextIntlClientProvider } from "next-intl";
import { getMessages, getTranslations, setRequestLocale } from "next-intl/server";
import { getCalculatorLabels } from "@/components/calculator/labels";
import { ReportLanguageNav } from "@/components/report/report-language-nav";
import { ReportView } from "@/components/report/report-view";
import { PageShell } from "@/components/site/page-shell";
import { getLoShuContent } from "@/content/lo-shu";
import { familyNumbers, meaningHref, type Family } from "@/content/meanings";
import { getMeanings } from "@/i18n/meanings";
import { getPersonalYears } from "@/i18n/personal-years";
import type { Locale } from "@/i18n/routing";

export const dynamic = "force-static";

type Props = { params: Promise<{ locale: Locale }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "report" });
  return { title: t("metaTitle"), robots: { index: false }, referrer: "no-referrer" };
}

const linksFor = (locale: Locale, family: Family) =>
  Object.fromEntries(familyNumbers(family).map((number) => [number, meaningHref(locale, family, number)]));

/** The same file for everyone. <ReportView> fills it in, in the browser. */
export default async function ReportPage({ params }: Props) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations({ locale, namespace: "site" });
  const { report, numbers, grid, share, meaningPage, personalYearPage } = await getMessages({ locale });

  return (
    <PageShell
      locale={locale}
      path="/report"
      languageNav={<ReportLanguageNav locale={locale} label={t("language")} />}
    >
      <NextIntlClientProvider
        locale={locale}
        timeZone="Asia/Kolkata"
        messages={{ report, numbers, grid, share, meaningPage, personalYearPage }}
      >
        <ReportView
          locale={locale}
          labels={await getCalculatorLabels(locale)}
          meanings={await getMeanings(locale)}
          years={await getPersonalYears(locale)}
          loShu={getLoShuContent(locale)}
          links={{
            bhagyank: linksFor(locale, "bhagyank"),
            moolank: linksFor(locale, "moolank"),
            "name-number": linksFor(locale, "name-number"),
          }}
        />
      </NextIntlClientProvider>
    </PageShell>
  );
}
