import { getTranslations } from "next-intl/server";
import type { Locale } from "@/i18n/routing";

/**
 * The calculator is a client component. Passing it plain strings keeps the
 * next-intl runtime and the full message files out of the browser bundle.
 */
export async function getCalculatorLabels(locale: Locale) {
  const form = await getTranslations({ locale, namespace: "form" });
  const errors = await getTranslations({ locale, namespace: "errors" });
  const grid = await getTranslations({ locale, namespace: "grid" });
  const cells: Record<string, string> = {};
  for (let digit = 1; digit <= 9; digit++) {
    for (let count = 0; count <= MAX_REPEATS; count++) {
      cells[`${digit}x${count}`] = grid("cell", { digit, count });
    }
  }
  return {
    name: form("name"),
    nameHint: form("nameHint"),
    birthDate: form("birthDate"),
    system: form("system"),
    chaldean: form("chaldean"),
    chaldeanHint: form("chaldeanHint"),
    pythagorean: form("pythagorean"),
    pythagoreanHint: form("pythagoreanHint"),
    submit: form("submit"),
    readAs: form("readAs"),
    privacy: form("privacy"),
    gridTitle: grid("title"),
    gridWaiting: grid("waiting"),
    gridFilled: grid("filled"),
    cells,
    errors: {
      name: {
        empty: errors("name.empty"),
        tooLong: errors("name.tooLong"),
        unsupportedScript: errors("name.unsupportedScript"),
      },
      birthDate: {
        empty: errors("birthDate.empty"),
        invalid: errors("birthDate.invalid"),
        tooEarly: errors("birthDate.tooEarly"),
        future: errors("birthDate.future"),
      },
    },
  };
}

/** Eight date digits plus Moolank and Bhagyank, so no digit can appear more than 10 times. */
const MAX_REPEATS = 10;

export type CalculatorLabels = Awaited<ReturnType<typeof getCalculatorLabels>>;
