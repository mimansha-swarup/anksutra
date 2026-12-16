import Link from "next/link";
import { getTranslations } from "next-intl/server";
import type { ReactNode } from "react";
import { routing, type Locale } from "@/i18n/routing";

const LANGUAGE_NAMES: Record<Locale, string> = { en: "English", hi: "हिन्दी" };

type Props = {
  locale: Locale;
  /** This page's path after the language, e.g. "" or "/report?n=Ram", so switching keeps the page. */
  path: string;
  children: ReactNode;
};

export async function PageShell({ locale, path, children }: Props) {
  const t = await getTranslations({ locale, namespace: "site" });
  return (
    <div className="mx-auto flex min-h-dvh max-w-6xl flex-col px-5 sm:px-8">
      <a
        href="#main"
        className="sr-only rounded-md bg-haldi px-4 py-2 font-semibold text-neel-deep focus:not-sr-only focus:absolute focus:top-3 focus:left-3"
      >
        {t("skipToContent")}
      </a>
      <header className="flex items-center justify-between gap-4 py-5">
        <Link href={`/${locale}`} className="text-xl font-bold">
          {t("name")}
        </Link>
        <nav aria-label={t("language")}>
          <ul className="flex gap-1">
            {routing.locales.map((code) => (
              <li key={code}>
                {/* A plain link: the whole document changes language, including <html lang>. */}
                <a
                  href={`/${code}${path}`}
                  lang={code}
                  hrefLang={code}
                  aria-current={code === locale ? "true" : undefined}
                  className="inline-flex min-h-11 items-center rounded-md px-3 text-mist hover:text-chalk aria-[current]:font-semibold aria-[current]:text-chalk aria-[current]:underline aria-[current]:decoration-haldi aria-[current]:decoration-2 aria-[current]:underline-offset-8"
                >
                  {LANGUAGE_NAMES[code]}
                </a>
              </li>
            ))}
          </ul>
        </nav>
      </header>
      <main id="main" className="flex-1 py-8 sm:py-12">
        {children}
      </main>
      <footer className="border-t border-neel-raised py-6 text-sm text-mist">{t("entertainment")}</footer>
    </div>
  );
}
