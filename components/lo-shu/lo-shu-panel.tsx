import { useTranslations } from "next-intl";
// Not from the index, which would bring the text in every language into the browser.
import { READING_KEYS, readingKey, type DigitContent, type LoShuContent } from "@/content/lo-shu/types";
import type { Locale } from "@/i18n/routing";
import { loShuPlanes, type LoShuGrid } from "@/lib/numerology";
import { LoShuSquare } from "./lo-shu-square";
import { PlaneMark } from "./plane-mark";

type Digit = keyof LoShuContent["digits"];
type Props = { locale: Locale; grid: LoShuGrid; content: LoShuContent };

/** The square, its eight planes, and what each digit means by how often it appears. */
export function LoShuPanel({ locale, grid, content }: Props) {
  const t = useTranslations("grid");
  const planes = loShuPlanes(grid);
  const list = new Intl.ListFormat(`${locale}-IN`, { type: "conjunction" });
  const join = (digits: readonly number[]) => list.format(digits.map(String));

  const cells = grid.rows.flat().sort((a, b) => a.digit - b.digit);
  const present = cells.filter(({ count }) => count > 0);
  const missing = cells.filter(({ count }) => count === 0);
  const complete = planes.filter(({ status }) => status === "complete");

  const digitList = (items: typeof cells) => (
    <ul className="mt-4">
      {items.map(({ digit, count }) => (
        <DigitRow
          key={digit}
          digit={digit}
          count={count}
          content={content.digits[digit as Digit]}
          countText={t("count", { count })}
          compareText={t("compare", { digit })}
          label={(times) => (times === 0 ? t("noDigit", { digit }) : times > 3 ? t("orMore", { digits: repeat(digit, 4) }) : repeat(digit, times))}
          yours={t("yours")}
        />
      ))}
    </ul>
  );

  return (
    <div className="flex flex-col gap-16">
      <div className="flex flex-col items-center gap-9 pt-4 md:flex-row md:gap-16">
        <div className="w-84 max-w-full flex-none">
          <LoShuSquare
            grid={grid}
            caption={t("title")}
            describeCell={(digit, count) => t("cell", { digit, count })}
          />
        </div>
        <div className="min-w-0">
          <h2 className="display text-[1.625rem] font-semibold">{t("title")}</h2>
          <p className="mt-3 text-mist">{t("body")}</p>
          <p className="mt-3">
            {complete.length
              ? t("completePlanes", { count: complete.length, planes: list.format(complete.map(({ id }) => content.planes[id].name)) })
              : t("noCompletePlanes")}
          </p>
          {missing.length ? (
            <div className="mt-4.5 flex flex-wrap items-center gap-2.5">
              <p id="missing" className="text-sm text-dim">
                {t("missing")}
              </p>
              <ul aria-labelledby="missing" className="flex flex-wrap gap-4">
                {missing.map(({ digit }) => (
                  <li
                    key={digit}
                    className="display text-2xl font-bold text-gold"
                  >
                    {digit}
                  </li>
                ))}
              </ul>
            </div>
          ) : (
            <p className="mt-4.5">{t("noneMissing")}</p>
          )}
        </div>
      </div>

      <section>
        <h2 className="display text-[1.625rem] font-semibold">{t("planesTitle")}</h2>
        <p className="mt-2 max-w-[65ch] text-mist">{t("planesIntro")}</p>
        <ul className="mt-6 grid gap-x-14 md:grid-cols-2">
          {planes.map((plane) => {
            const { name, about, complete, empty } = content.planes[plane.id];
            const isComplete = plane.status === "complete";
            return (
              <li key={plane.id} className="flex gap-5 border-t border-tile-line py-6">
                <PlaneMark digits={plane.digits} missing={plane.missing} />
                <div className="min-w-0">
                  <h3 className={`display text-xl font-semibold ${isComplete ? "text-gold" : ""}`}>{name}</h3>
                  <p className="text-sm text-dim">
                    {plane.digits.join(" · ")} <span className="ml-2">{t(`status.${plane.status}`, { count: plane.present.length })}</span>
                  </p>
                  <p className="mt-2.5 text-sm text-dim">{about}</p>
                <p className="mt-2 text-[0.9375rem] text-mist">
                  {plane.status === "complete"
                    ? complete
                    : plane.status === "empty"
                      ? empty
                      : t(plane.id === "golden" || plane.id === "silver" ? "yogPartial" : "planePartial", {
                          present: join(plane.present),
                          missing: join(plane.missing),
                          missingCount: plane.missing.length,
                        })}
                </p>
                </div>
              </li>
            );
          })}
        </ul>
      </section>

      <section>
        <h2 className="display text-[1.625rem] font-semibold">{t("presentTitle")}</h2>
        <p className="mt-2 max-w-[65ch] text-mist">{t("presentIntro")}</p>
        {digitList(present)}
      </section>

      {missing.length > 0 && (
        <section>
          <h2 className="display text-[1.625rem] font-semibold">{t("missingTitle")}</h2>
          <p className="mt-2 max-w-[65ch] text-mist">{t("missingIntro")}</p>
          {digitList(missing)}
        </section>
      )}
    </div>
  );
}

function repeat(digit: number, times: number): string {
  return String(digit).repeat(times);
}

type DigitRowProps = {
  digit: number;
  count: number;
  content: DigitContent;
  countText: string;
  compareText: string;
  /** "22" for two, or words for none and four or more. */
  label: (times: number) => string;
  yours: string;
};

function DigitRow({ digit, count, content, countText, compareText, label, yours }: DigitRowProps) {
  const own = readingKey(count);
  return (
    <li className="grid gap-x-10 gap-y-3 border-t border-tile-line py-6 md:grid-cols-[17rem_minmax(0,1fr)]">
      <div className="min-w-0">
        <p
          aria-hidden="true"
          className={`display text-5xl leading-none! font-bold wrap-anywhere ${count ? "text-gold" : "text-[#8d83b0]"}`}
        >
          {repeat(digit, Math.max(count, 1))}
        </p>
        <h3 className="display mt-3 text-lg font-semibold">{content.theme}</h3>
        <p className="text-sm text-dim">{countText}</p>
      </div>
      <div className="max-w-[65ch] min-w-0">
      <p className="text-mist">{content.readings[own]}</p>
      <details className="mt-1.5">
        <summary className="flex min-h-11 cursor-pointer items-center text-sm font-medium text-gold hover:text-gold-bright">
          <span className="link">{compareText}</span>
        </summary>
        <dl className="flex flex-col gap-3.5 pt-2 pb-1 text-sm">
          {READING_KEYS.map((key, times) => (
            <div key={key}>
              <dt className="font-semibold">
                {label(times)}
                {key === own && <span className="ml-2 font-medium text-gold">{yours}</span>}
              </dt>
              <dd className="mt-0.5 text-mist">{content.readings[key]}</dd>
            </div>
          ))}
        </dl>
      </details>
      </div>
    </li>
  );
}
