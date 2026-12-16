import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { Calculator } from "@/components/calculator/calculator";
import { getCalculatorLabels } from "@/components/calculator/labels";
import { PageShell } from "@/components/site/page-shell";
import type { Locale } from "@/i18n/routing";

export const dynamic = "force-static";

type Props = { params: Promise<{ locale: Locale }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "home" });
  return { title: t("metaTitle"), description: t("metaDescription") };
}

export default async function HomePage({ params }: Props) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations({ locale, namespace: "home" });
  return (
    <PageShell locale={locale} path="">
      <h1 className="max-w-3xl text-4xl font-bold sm:text-6xl">{t("title")}</h1>
      <p className="mt-5 mb-12 max-w-prose text-lg text-mist">{t("intro")}</p>
      <Calculator locale={locale} labels={await getCalculatorLabels(locale)} />
    </PageShell>
  );
}
