import type { Locale } from "@/i18n/routing";
import { en } from "./en";
import { hi } from "./hi";
import type { LoShuContent } from "./types";

export * from "./types";

const CONTENT: Record<Locale, LoShuContent> = { en, hi };

export function getLoShuContent(locale: Locale): LoShuContent {
  return CONTENT[locale];
}
