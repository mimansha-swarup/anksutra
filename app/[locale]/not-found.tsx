import Link from "next/link";
import { getLocale, getTranslations } from "next-intl/server";
import { PageShell } from "@/components/site/page-shell";

export default async function NotFound() {
  const locale = await getLocale();
  const t = await getTranslations({ locale, namespace: "notFound" });
  return (
    <PageShell locale={locale} path="">
      <div className="wrap py-16 md:py-24">
        <h1 className="display text-4xl font-bold md:text-5xl">{t("title")}</h1>
        <p className="mt-4 text-lg text-mist">{t("body")}</p>
        <Link href={`/${locale}`} className="cta mt-8 sm:w-fit">
          {t("home")}
        </Link>
      </div>
    </PageShell>
  );
}
