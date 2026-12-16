import Link from "next/link";
import { getLocale, getTranslations } from "next-intl/server";
import { PageShell } from "@/components/site/page-shell";

export default async function NotFound() {
  const locale = await getLocale();
  const t = await getTranslations({ locale, namespace: "notFound" });
  return (
    <PageShell locale={locale} path="">
      <h1 className="text-4xl font-bold sm:text-5xl">{t("title")}</h1>
      <p className="mt-4 text-lg text-mist">{t("body")}</p>
      <p className="mt-8">
        <Link href={`/${locale}`} className="text-lg underline underline-offset-4">
          {t("home")}
        </Link>
      </p>
    </PageShell>
  );
}
