import type { Metadata } from "next";
import type { CSSProperties } from "react";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { Calculator } from "@/components/calculator/calculator";
import { getCalculatorLabels } from "@/components/calculator/labels";
import { NumberExplorer } from "@/components/meanings/number-explorer";
import { PageShell } from "@/components/site/page-shell";
import type { Locale } from "@/i18n/routing";
import { getMeanings } from "@/i18n/meanings";
import { meaningHref, MEANING_NUMBERS } from "@/content/meanings";
import { JsonLd } from "@/components/site/json-ld";
import { absoluteUrl, languageAlternates } from "@/lib/site";

export const dynamic = "force-static";

type Props = { params: Promise<{ locale: Locale }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "home" });
  return {
    title: t("metaTitle"),
    description: t("metaDescription"),
    alternates: { canonical: absoluteUrl(`/${locale}`), languages: languageAlternates("") },
  };
}

export default async function HomePage({ params }: Props) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations({ locale, namespace: "home" });
  const meanings = await getMeanings(locale);
  const tPage = await getTranslations({ locale, namespace: "meaningPage" });
  return (
    <PageShell locale={locale} path="">
      <JsonLd
        data={{ "@type": "WebSite", name: "AnkSutra", url: absoluteUrl(`/${locale}`), inLanguage: `${locale}-IN` }}
      />
      <section className="wrap grid items-center gap-7 pt-5 pb-12 md:pt-12 md:pb-20 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)] lg:gap-14">
        <div className="animate-rise">
          <p className="kicker mb-4.5">{t("kicker")}</p>
          <h1 className="display text-[2.75rem] font-bold md:text-7xl [:lang(en)_&]:leading-[1.02]">
            {t("titleStart")}
            <br />
            <span className="text-gold">{t("titleEnd")}</span>
          </h1>
          <p className="mt-3.5 max-w-130 text-mist md:mt-5.5 md:text-[1.1875rem]">{t("intro")}</p>
          <ul className="mt-7.5 hidden flex-wrap gap-2.5 text-sm text-mist md:flex">
            {(["chipSystems", "chipLanguages", "chipNoSignup"] as const).map((key) => (
              <li key={key} className="rounded-full border border-[#362c60] px-3.5 py-1.5">
                {t(key)}
              </li>
            ))}
          </ul>
        </div>
        <div className="min-w-0 animate-rise [animation-delay:.15s]">
          <Calculator locale={locale} labels={await getCalculatorLabels(locale)} />
        </div>
      </section>

      <section id="numbers" className="relative border-y border-band-line bg-band py-12 md:py-18">
        <div className="wrap">
          <h2 className="scroll-in display text-3xl font-semibold md:text-[2.375rem]">{t("exploreTitle")}</h2>
          <p className="scroll-in mt-2.5 mb-7 text-[1.0625rem] text-mist">{t("exploreIntro")}</p>
          <NumberExplorer
            label={t("exploreTitle")}
            readMore={tPage("readMore")}
            items={MEANING_NUMBERS.map((number) => ({
              number,
              ...meanings[number],
              // 11, 22 and 33 are only ever name numbers.
              href: meaningHref(locale, number > 9 ? "name-number" : "bhagyank", number),
            }))}
          />
        </div>
      </section>

      <section className="wrap pt-12 pb-16 md:pt-18 md:pb-20">
        <ul className="grid gap-4.5 md:grid-cols-3">
          {(["working", "india", "share"] as const).map((key, i) => (
            <li key={key} className="scroll-in glass p-7" style={{ "--shift": `${40 + i * 24}px` } as CSSProperties}>
              <p aria-hidden="true" className="display text-[2.625rem] font-bold text-gold">
                0{i + 1}
              </p>
              <h2 className="display mt-2 text-xl font-semibold">{t(`${key}Title`)}</h2>
              <p className="mt-2 text-[0.9375rem] text-dim">{t(`${key}Body`)}</p>
            </li>
          ))}
        </ul>
      </section>
    </PageShell>
  );
}
