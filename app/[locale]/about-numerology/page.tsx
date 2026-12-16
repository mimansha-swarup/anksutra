import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { Breadcrumb } from "@/components/site/breadcrumb";
import { PageShell } from "@/components/site/page-shell";
import { SINGLE_DIGITS } from "@/content/meanings/types";
import type { Locale } from "@/i18n/routing";
import { buildProfile, LETTER_VALUES, type NumerologySystem } from "@/lib/numerology";
import { absoluteUrl, languageAlternates } from "@/lib/site";

export const dynamic = "force-static";

const PATH = "/about-numerology";
const NUMBERS = ["moolank", "bhagyank", "nameNumber", "soulUrge", "personality", "personalYear"] as const;
const CHOICES = ["masters", "lifePath", "newYear", "system", "y", "hindi", "grid"] as const;
const STATEMENTS = ["advice", "quiet", "unused", "decisions", "worry"] as const;
const PROMISES = ["remedies", "advice", "storage", "free"] as const;
const SOURCES = [
  { key: "forer", href: "https://doi.org/10.1037/h0059240" },
  {
    key: "nobel",
    href: "https://facultyprofile.csuohio.edu/en/publications/a-test-of-numerology-birth-numbers-do-not-predict-nobel-prize-win/",
  },
  { key: "word", href: "https://en.wikipedia.org/wiki/Numerology" },
] as const;

type Props = { params: Promise<{ locale: Locale }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "aboutPage" });
  const title = t("metaTitle");
  const description = t("metaDescription");
  const url = absoluteUrl(`/${locale}${PATH}`);
  return {
    title,
    description,
    alternates: { canonical: url, languages: languageAlternates(PATH) },
    openGraph: { type: "article", siteName: "AnkSutra", title, description, url },
  };
}

/** Worked out by the calculator itself, so this page can't disagree with it. */
function exampleProfile() {
  const outcome = buildProfile({
    name: "Ram",
    birthDate: "1995-08-15",
    system: "chaldean",
    today: { year: 2026, month: 1, day: 1 },
  });
  if (!outcome.ok) throw new Error("The example on the About page has to be valid");
  return outcome.profile;
}

const lettersFor = (system: NumerologySystem, value: number) =>
  Object.keys(LETTER_VALUES[system])
    .filter((letter) => LETTER_VALUES[system][letter] === value)
    .join(" ");

export default async function AboutPage({ params }: Props) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations({ locale, namespace: "aboutPage" });
  const tNumbers = await getTranslations({ locale, namespace: "numbers" });
  const example = exampleProfile();
  const heading = "display text-3xl font-semibold md:text-[2.375rem]";

  return (
    <PageShell locale={locale} path={PATH}>
      <article className="wrap pb-16 md:pb-24">
        <Breadcrumb locale={locale} trail={[{ name: t("title") }]} />
        <header className="pt-5 md:pt-8">
          <h1 className="display text-[2.75rem] font-bold md:text-6xl">{t("title")}</h1>
          <p className="mt-5 max-w-[60ch] text-mist md:text-lg">{t("intro")}</p>
        </header>

        <section id="real" className="scroll-mt-6 pt-14 md:pt-20">
          <h2 className={heading}>{t("realTitle")}</h2>
          <p className="mt-5 max-w-[65ch] text-lg">{t("realAnswer")}</p>
          <div className="mt-9 grid gap-x-16 gap-y-10 lg:grid-cols-2">
            <div>
              <h3 className="display text-xl font-semibold">{t("tryTitle")}</h3>
              <p className="mt-2 text-mist">{t("tryIntro")}</p>
              <ul className="display mt-5 flex flex-col gap-4 text-xl leading-snug! text-gold">
                {STATEMENTS.map((key) => (
                  <li key={key}>{t(`try.${key}`)}</li>
                ))}
              </ul>
              <p className="mt-5 text-mist">{t("tryReveal")}</p>
            </div>
            <div className="flex flex-col gap-7">
              {(["barnum", "tested", "why"] as const).map((key) => (
                <div key={key}>
                  <h3 className="display text-xl font-semibold">{t(`${key}Title`)}</h3>
                  <p className="mt-2 max-w-[65ch] text-mist">{t(`${key}Body`)}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section className="pt-14 md:pt-20">
          <h2 className={heading}>{t("numbersTitle")}</h2>
          <p className="mt-3 max-w-[65ch] text-mist">{t("numbersIntro")}</p>
          <dl className="mt-8 grid gap-x-14 md:grid-cols-2">
            {NUMBERS.map((key) => (
              <div key={key} className="flex items-start justify-between gap-6 border-t border-tile-line py-6">
                <div>
                  <dt className="display text-xl font-semibold">{tNumbers(key, { year: "2026" })}</dt>
                  <dd className="mt-1.5 text-mist">{t(`rules.${key}`)}</dd>
                </div>
                <dd className="display text-5xl leading-none! font-bold text-gold">{example[key]?.value}</dd>
              </div>
            ))}
          </dl>
        </section>

        <div className="grid gap-x-16 gap-y-14 pt-14 md:pt-20 lg:grid-cols-[minmax(0,1fr)_24rem]">
          <section>
            <h2 className={heading}>{t("choicesTitle")}</h2>
            <p className="mt-3 max-w-[65ch] text-mist">{t("choicesIntro")}</p>
            <dl className="mt-7 flex max-w-[65ch] flex-col gap-6">
              {CHOICES.map((key) => (
                <div key={key}>
                  <dt className="font-semibold">{t(`choices.${key}.title`)}</dt>
                  <dd className="mt-1.5 text-mist">{t(`choices.${key}.body`)}</dd>
                </div>
              ))}
            </dl>
          </section>
          <section>
            <h2 className={heading}>{t("lettersTitle")}</h2>
            <table className="mt-6 w-full text-left">
              <thead className="text-sm text-dim">
                <tr>
                  <th scope="col" className="pb-3 font-medium">
                    {t("value")}
                  </th>
                  <th scope="col" className="pb-3 font-medium">
                    {t("chaldean")}
                  </th>
                  <th scope="col" className="pb-3 font-medium">
                    {t("pythagorean")}
                  </th>
                </tr>
              </thead>
              <tbody>
                {SINGLE_DIGITS.map((value) => (
                  <tr key={value} className="border-t border-tile-line">
                    <th scope="row" className="display py-2.5 text-xl font-bold text-gold">
                      {value}
                    </th>
                    <td className="py-2.5">{lettersFor("chaldean", value) || t("none")}</td>
                    <td className="py-2.5">{lettersFor("pythagorean", value)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            <p className="mt-4 text-sm text-dim">{t("lettersNote")}</p>
          </section>
        </div>

        <section className="pt-14 md:pt-20">
          <h2 className={heading}>{t("promisesTitle")}</h2>
          <dl className="mt-7 grid gap-x-14 gap-y-6 md:grid-cols-2">
            {PROMISES.map((key) => (
              <div key={key}>
                <dt className="font-semibold">{t(`promises.${key}.title`)}</dt>
                <dd className="mt-1.5 max-w-[65ch] text-mist">{t(`promises.${key}.body`)}</dd>
              </div>
            ))}
          </dl>
        </section>

        <section className="mt-14 border-t border-tile-line pt-9 md:mt-20">
          <h2 className="display text-xl font-semibold">{t("sourcesTitle")}</h2>
          <ul className="mt-3 flex flex-col gap-3 text-[0.9375rem]">
            {SOURCES.map(({ key, href }) => (
              <li key={key}>
                <a href={href} className="link inline-block py-1">
                  {t(`sources.${key}`)}
                </a>
              </li>
            ))}
          </ul>
        </section>
      </article>
    </PageShell>
  );
}
