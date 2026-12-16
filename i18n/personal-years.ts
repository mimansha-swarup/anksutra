import { getTranslations } from "next-intl/server";
import { SINGLE_DIGITS } from "@/content/meanings/types";
import { getPersonalYear, personalYearHref } from "@/content/personal-year";
import type { Locale } from "./routing";

/** The nine years in order, with a name, a short reading and where to read more. */
export async function getPersonalYears(locale: Locale) {
  const t = await getTranslations({ locale, namespace: "personalYearPage" });
  return SINGLE_DIGITS.map((number) => ({
    number,
    name: t("name", { number }),
    title: t(`years.${number}.title`),
    about: t(`years.${number}.about`),
    href: personalYearHref(locale, number),
    /** False where `href` is only its place on the overview. */
    hasPage: getPersonalYear(locale, number) !== null,
  }));
}
