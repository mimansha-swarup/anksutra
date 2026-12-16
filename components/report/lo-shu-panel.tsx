import { getTranslations } from "next-intl/server";
import { getLoShuContent, READING_KEYS, readingKey, type DigitContent } from "@/content/lo-shu";
import type { Locale } from "@/i18n/routing";
import { LO_SHU_LAYOUT, loShuPlanes, type LoShuGrid, type LoShuPlane } from "@/lib/numerology";
import { LoShuSquare } from "./lo-shu-square";

type Digit = keyof ReturnType<typeof getLoShuContent>["digits"];
type Props = { locale: Locale; grid: LoShuGrid };

/** The square, its eight planes, and what each digit means by how often it appears. */
export async function LoShuPanel({ locale, grid }: Props) {
  const t = await getTranslations({ locale, namespace: "grid" });
  const content = getLoShuContent(locale);
  const planes = loShuPlanes(grid);
  const list = new Intl.ListFormat(`${locale}-IN`, { type: "conjunction" });
  const join = (digits: readonly number[]) => list.format(digits.map(String));

  const cells = grid.rows.flat().sort((a, b) => a.digit - b.digit);
  const present = cells.filter(({ count }) => count > 0);
  const missing = cells.filter(({ count }) => count === 0);
  const complete = planes.filter(({ status }) => status === "complete");

  const digitList = (items: typeof cells) => (
    // Cards match in height until one is opened, so the card beside it doesn't stretch.
    <ul className="mt-6 grid gap-4.5 has-[details[open]]:items-start md:grid-cols-2">
      {items.map(({ digit, count }) => (
        <DigitCard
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
    <div className="flex flex-col gap-12">
      <div className="glass flex flex-col items-center gap-7 p-6 md:flex-row md:gap-9 md:p-9">
        <div className="w-75 max-w-full flex-none">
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
              <ul aria-labelledby="missing" className="flex flex-wrap gap-2.5">
                {missing.map(({ digit }) => (
                  <li
                    key={digit}
                    className="display flex size-11 items-center justify-center rounded-xl border border-dashed border-gold text-xl font-bold text-gold"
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
        {/* Three across, so rows, columns and diagonals each get a line of their own. */}
        <ul className="mt-6 grid gap-4.5 md:grid-cols-2 lg:grid-cols-3">
          {planes.map((plane) => {
            const { name, about, complete, empty } = content.planes[plane.id];
            return (
              <li
                key={plane.id}
                className={`rounded-[1.25rem] border p-5.5 ${plane.status === "complete" ? "border-gold/60 bg-raised" : "border-tile-line bg-tile"}`}
              >
                <div className="flex items-center gap-4">
                  <PlaneDiagram plane={plane} />
                  <div className="min-w-0">
                    <h3 className="display text-lg font-semibold">{name}</h3>
                    <p className={`text-sm ${plane.status === "complete" ? "text-gold" : "text-dim"}`}>
                      {t(`status.${plane.status}`, { count: plane.present.length })}
                    </p>
                  </div>
                </div>
                <p className="mt-4 text-sm text-dim">{about}</p>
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

/** The square in miniature, with this plane's three cells picked out. */
function PlaneDiagram({ plane }: { plane: LoShuPlane }) {
  return (
    <div aria-hidden="true" className="grid flex-none grid-cols-3 gap-1">
      {LO_SHU_LAYOUT.flat().map((digit) => {
        const style = plane.present.includes(digit)
          ? "bg-gold text-gold-ink"
          : plane.missing.includes(digit)
            ? "border border-dashed border-gold text-gold"
            : "bg-field text-transparent";
        return (
          <span key={digit} className={`flex size-6 items-center justify-center rounded-md text-xs font-bold ${style}`}>
            {digit}
          </span>
        );
      })}
    </div>
  );
}

type DigitCardProps = {
  digit: number;
  count: number;
  content: DigitContent;
  countText: string;
  compareText: string;
  /** "22" for two, or words for none and four or more. */
  label: (times: number) => string;
  yours: string;
};

function DigitCard({ digit, count, content, countText, compareText, label, yours }: DigitCardProps) {
  const own = readingKey(count);
  return (
    <li className="glass rounded-[1.25rem] p-6">
      <div className="flex items-start justify-between gap-4">
        <div className="min-w-0">
          <h3 className="display text-lg font-semibold">{content.theme}</h3>
          <p className="mt-0.5 text-sm text-dim">{countText}</p>
        </div>
        <p
          aria-hidden="true"
          className={`display text-[2.25rem] leading-none! font-bold ${count ? "text-gold" : "text-[#8d83b0]"}`}
        >
          {repeat(digit, Math.max(count, 1))}
        </p>
      </div>
      <p className="mt-3 text-[0.9375rem] text-mist">{content.readings[own]}</p>
      <details className="mt-3 border-t border-tile-line pt-1">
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
    </li>
  );
}
