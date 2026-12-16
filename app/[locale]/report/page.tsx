import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { Calculator } from "@/components/calculator/calculator";
import { getCalculatorLabels } from "@/components/calculator/labels";
import { LoShuSquare } from "@/components/lo-shu-square";
import { AnimatedWorking } from "@/components/report/animated-working";
import { NumberEntry } from "@/components/report/number-entry";
import { PageShell } from "@/components/site/page-shell";
import type { Locale } from "@/i18n/routing";
import {
  buildProfile,
  isMasterNumber,
  MAX_NAME_LENGTH,
  parseSystem,
  type CalendarDate,
  type NumberResult,
  type NumerologySystem,
} from "@/lib/numerology";
import { todayInIndia } from "@/lib/today";

export const dynamic = "force-dynamic";

type Query = Record<string, string | string[] | undefined>;
type Props = { params: Promise<{ locale: Locale }>; searchParams: Promise<Query> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "report" });
  // No name in the title: it would show up in shared tabs and link previews.
  return { title: t("metaTitle"), robots: { index: false }, referrer: "no-referrer" };
}

function first(value: string | string[] | undefined): string {
  return (Array.isArray(value) ? value[0] : value) ?? "";
}

function reportPath(name: string, birthDate: string, system: NumerologySystem): string {
  return `/report?${new URLSearchParams({ n: name, d: birthDate, s: system })}`;
}

function formatDate({ year, month, day }: CalendarDate, locale: Locale): string {
  return new Intl.DateTimeFormat(`${locale}-IN`, { dateStyle: "long", timeZone: "UTC" }).format(
    Date.UTC(year, month - 1, day),
  );
}

export default async function ReportPage({ params, searchParams }: Props) {
  const { locale } = await params;
  setRequestLocale(locale);
  const query = await searchParams;
  const name = first(query.n).slice(0, MAX_NAME_LENGTH + 1);
  const birthDate = first(query.d).slice(0, 20);
  const system = parseSystem(first(query.s));

  const t = await getTranslations({ locale, namespace: "report" });
  const tNumbers = await getTranslations({ locale, namespace: "numbers" });
  const tGrid = await getTranslations({ locale, namespace: "grid" });
  const labels = await getCalculatorLabels(locale);
  const path = reportPath(name, birthDate, system);
  const outcome = buildProfile({ name, birthDate, system, today: todayInIndia() });

  if (!outcome.ok) {
    return (
      <PageShell locale={locale} path={path}>
        <h1 className="mb-10 text-4xl font-bold sm:text-5xl">{t("errorTitle")}</h1>
        <Calculator
          locale={locale}
          labels={labels}
          defaults={{ name, birthDate, system }}
          initialErrors={outcome.errors}
          showGrid={false}
        />
      </PageShell>
    );
  }

  const { profile } = outcome;
  const otherSystem: NumerologySystem = system === "chaldean" ? "pythagorean" : "chaldean";
  const masterText = (result: NumberResult | null) =>
    result && isMasterNumber(result.value) ? t("master", { value: result.value }) : undefined;

  return (
    <PageShell locale={locale} path={path}>
      <h1 className="text-4xl font-bold break-words sm:text-6xl">{profile.name.latin}</h1>
      <p className="mt-3 text-lg text-mist">{t("born", { date: formatDate(profile.birthDate, locale) })}</p>
      {profile.name.transliterated && (
        <p className="mt-1 text-lg text-mist">
          {t("readAs", { name: profile.name.latin })}{" "}
          <a href="#change" className="text-chalk underline underline-offset-4">
            {t("changeSpelling")}
          </a>
        </p>
      )}

      <section className="mt-10 rounded-2xl bg-neel-deep p-6 sm:p-10">
        <h2 className="text-2xl font-semibold">{tNumbers("lifePath.title")}</h2>
        <p className="mt-1 mb-8 text-mist">{tNumbers("lifePath.about")}</p>
        <AnimatedWorking steps={profile.lifePath.steps} labels={{ skip: t("skip"), replay: t("replay") }} />
        {masterText(profile.lifePath) && <p className="mt-5">{masterText(profile.lifePath)}</p>}
      </section>

      <div className="mt-16 grid gap-x-16 gap-y-16 md:grid-cols-2">
        <section>
          <h2 className="text-2xl font-semibold">{t("fromBirthDate")}</h2>
          <ul className="mt-8 space-y-10">
            {(["moolank", "bhagyank", "personalYear"] as const).map((key) => (
              <NumberEntry
                key={key}
                title={
                  key === "personalYear"
                    ? tNumbers("personalYear.title", { year: String(profile.year) })
                    : tNumbers(`${key}.title`)
                }
                about={tNumbers(`${key}.about`)}
                result={profile[key]}
                emptyText=""
              />
            ))}
          </ul>
        </section>

        <section>
          <h2 className="text-2xl font-semibold">{t("fromName")}</h2>
          <ul className="mt-8 space-y-10">
            {(["nameNumber", "soulUrge", "personality"] as const).map((key) => (
              <NumberEntry
                key={key}
                title={tNumbers(`${key}.title`)}
                about={tNumbers(`${key}.about`)}
                result={profile[key]}
                emptyText={t("noLetters")}
                masterText={masterText(profile[key])}
              />
            ))}
          </ul>
          <p className="mt-10 text-mist">
            {t(`usingSystem.${system}`)}{" "}
            <a
              href={`/${locale}${reportPath(name, birthDate, otherSystem)}`}
              className="text-chalk underline underline-offset-4"
            >
              {t(`switchTo.${otherSystem}`)}
            </a>
          </p>
        </section>
      </div>

      <section className="mt-16 grid items-center gap-8 md:grid-cols-2 md:gap-16">
        <div className="w-full max-w-88">
          <LoShuSquare
            grid={profile.loShu}
            caption={tGrid("title")}
            describeCell={(digit, count) => tGrid("cell", { digit, count })}
          />
        </div>
        <div>
          <h2 className="text-2xl font-semibold">{tGrid("title")}</h2>
          <p className="mt-2 text-mist">{tGrid("filled")}</p>
          <p className="mt-4 text-lg">
            {profile.loShu.missing.length
              ? tGrid("missingList", { digits: profile.loShu.missing.join(", ") })
              : tGrid("noneMissing")}
          </p>
        </div>
      </section>

      <section id="change" className="mt-20 scroll-mt-8">
        <h2 className="mb-8 text-2xl font-semibold">{t("changeDetails")}</h2>
        <Calculator
          locale={locale}
          labels={labels}
          defaults={{ name: profile.name.latin, birthDate, system }}
          showGrid={false}
        />
      </section>
    </PageShell>
  );
}
