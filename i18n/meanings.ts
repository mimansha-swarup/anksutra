import { getTranslations } from "next-intl/server";
import type { Locale } from "./routing";

/** Every value a number can finish on. */
export const MEANING_NUMBERS = [1, 2, 3, 4, 5, 6, 7, 8, 9, 11, 22, 33] as const;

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
