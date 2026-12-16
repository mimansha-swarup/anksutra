import { routing, type Locale } from "@/i18n/routing";

const LANGUAGES: Record<Locale, { name: string; short: string }> = {
  en: { name: "English", short: "EN" },
  hi: { name: "हिन्दी", short: "हिं" },
};

type Props = { locale: Locale; label: string; href: (locale: Locale) => string };

export function LanguageNav({ locale, label, href }: Props) {
  return (
    <nav aria-label={label}>
      <ul className="flex rounded-full border border-field-line bg-field p-1">
        {routing.locales.map((code) => (
          <li key={code}>
            {/* A plain link: the whole document changes language, including <html lang>. */}
            <a
              href={href(code)}
              lang={code}
              hrefLang={code}
              // Starts with what is on screen, so voice control finds it too.
              aria-label={`${LANGUAGES[code].short}: ${LANGUAGES[code].name}`}
              aria-current={code === locale ? "true" : undefined}
              className="flex h-9 min-w-11 items-center justify-center rounded-full px-3.5 text-sm font-semibold text-mist hover:text-ivory aria-[current]:bg-gold aria-[current]:text-gold-ink"
            >
              {LANGUAGES[code].short}
            </a>
          </li>
        ))}
      </ul>
    </nav>
  );
}
