import { getTranslations } from "next-intl/server";
import type { Locale } from "@/i18n/routing";

/**
 * The calculator is a client component. Passing it plain strings keeps the
 * next-intl runtime and the full message files out of the browser bundle.
 */
export async function getCalculatorLabels(locale: Locale) {
  const form = await getTranslations({ locale, namespace: "form" });
  const errors = await getTranslations({ locale, namespace: "errors" });
  const numbers = await getTranslations({ locale, namespace: "numbers" });
  return {
    title: form("title"),
    name: form("name"),
    namePlaceholder: form("namePlaceholder"),
    birthDate: form("birthDate"),
    system: form("system"),
    chaldean: form("chaldean"),
    pythagorean: form("pythagorean"),
    submit: form("submit"),
    readAs: form("readAs"),
    privacy: form("privacy"),
    noScript: form("noScript"),
    moolank: numbers("moolank"),
    bhagyank: numbers("bhagyank"),
    nameNumber: form("previewName"),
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

export type CalculatorLabels = Awaited<ReturnType<typeof getCalculatorLabels>>;
