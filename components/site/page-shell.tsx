import { getTranslations } from "next-intl/server";
import type { ReactNode } from "react";
import type { Locale } from "@/i18n/routing";
import { LanguageNav } from "./language-nav";

type Props = {
  locale: Locale;
  /** This page's path after the language, e.g. "" or "/moolank/5", so switching keeps the page. */
  path: string | ((locale: Locale) => string);
  /** Replaces the language links, for a page whose address the server doesn't know. */
  languageNav?: ReactNode;
  children: ReactNode;
};

export async function PageShell({ locale, path, languageNav, children }: Props) {
  const t = await getTranslations({ locale, namespace: "site" });
  const pages = [
    { href: `/${locale}/lo-shu-grid`, label: t("loShu") },
    { href: `/${locale}/personal-year`, label: t("personalYear") },
  ];
  return (
    <div className="relative flex min-h-dvh flex-col overflow-x-clip">
      <div className="stars" />
      <div className="glow -top-65 -right-50 size-180" />
      <a
        href="#main"
        className="sr-only rounded-md bg-gold px-4 py-2 font-semibold text-gold-ink focus:not-sr-only focus:absolute focus:top-3 focus:left-3 focus:z-30"
      >
        {t("skipToContent")}
      </a>
      {/* Above the Bhagyank reveal, so the language can still be changed while it plays. */}
      <header className="wrap z-20 flex items-center justify-between gap-4 py-5.5">
        <a href={`/${locale}`} aria-label={t("home")} className="flex min-h-11 items-center">
          <span className="flex items-baseline gap-2.5">
            <span className="display text-2xl font-bold">
              Ank<span className="text-gold">Sutra</span>
            </span>
            <span lang="hi" className="text-sm text-dim">
              अंकसूत्र
            </span>
          </span>
        </a>
        <nav aria-label={t("navLabel")} className="hidden text-[0.9375rem] md:block">
          {/* The design's other links come back as their pages are built. */}
          <ul className="flex gap-7">
            {[
              { href: `/${locale}#numbers`, label: t("meanings") },
              ...pages,
            ].map(({ href, label }) => (
              <li key={href}>
                <a href={href} className="inline-flex min-h-11 items-center text-mist hover:text-gold-bright">
                  {label}
                </a>
              </li>
            ))}
          </ul>
        </nav>
        {languageNav ?? (
          <LanguageNav
            locale={locale}
            label={t("language")}
            href={(code) => `/${code}${typeof path === "string" ? path : path(code)}`}
          />
        )}
      </header>
      <main id="main" className="flex-1">
        {children}
      </main>
      <footer className="relative border-t border-band-line">
        <div className="wrap flex flex-wrap items-center justify-between gap-x-8 gap-y-1 pt-5 pb-7 text-sm text-faint">
          <p>
            © AnkSutra · {t("entertainment")}
          </p>
          {/* The header's links are hidden on phones, so this is how people there reach the pages. */}
          <nav aria-label={t("footerLabel")}>
            <ul className="flex flex-wrap gap-x-6">
              {[...pages, { href: `/${locale}/about-numerology`, label: t("about") }].map(({ href, label }) => (
                <li key={href}>
                  <a href={href} className="inline-flex min-h-11 items-center text-mist hover:text-gold-bright">
                    {label}
                  </a>
                </li>
              ))}
            </ul>
          </nav>
        </div>
      </footer>
    </div>
  );
}
