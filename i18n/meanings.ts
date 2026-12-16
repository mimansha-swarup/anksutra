import { getTranslations } from "next-intl/server";
import { MEANING_NUMBERS } from "@/content/meanings/types";
import type { Locale } from "./routing";

export type Meaning = { title: string; planet: string; keywords: string; about: string };

export async function getMeanings(locale: Locale): Promise<Record<number, Meaning>> {
  const t = await getTranslations({ locale, namespace: "meanings" });
  return Object.fromEntries(
    MEANING_NUMBERS.map((n) => [
      n,
      {
        title: t(`${n}.title`),
        planet: t(`${n}.planet`),
        keywords: t(`${n}.keywords`),
        about: t(`${n}.about`),
      },
    ]),
  );
}
