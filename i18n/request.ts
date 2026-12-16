import { hasLocale } from "next-intl";
import type { GetRequestConfigParams, RequestConfig } from "next-intl/server";
import en from "../messages/en.json";
import hi from "../messages/hi.json";
import { routing } from "./routing";

const messages = { en, hi };

/**
 * next-intl's docs wrap this in getRequestConfig(), which only adds types. Importing it here would
 * be circular, because next-intl/server loads this file, and the dev server fails on that.
 */
export default async function requestConfig({ requestLocale }: GetRequestConfigParams): Promise<RequestConfig> {
  const requested = await requestLocale;
  const locale = hasLocale(routing.locales, requested) ? requested : routing.defaultLocale;
  return { locale, messages: messages[locale], timeZone: "Asia/Kolkata" };
}
