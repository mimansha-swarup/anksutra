import type { LoShuGrid } from "@/lib/numerology";
import { LO_SHU_LAYOUT } from "@/lib/numerology";

type Props = {
  /** Null before a birth date is entered: the square is shown empty. */
  grid: LoShuGrid | null;
  caption: string;
  /** Screen-reader text for a cell, e.g. "5: appears twice". */
  describeCell: (digit: number, count: number) => string;
};

/** A 3×3 table. Digits you have are filled, and repeat as often as they appear. */
export function LoShuSquare({ grid, caption, describeCell }: Props) {
  const rows = grid?.rows ?? LO_SHU_LAYOUT.map((row) => row.map((digit) => ({ digit, count: 0 })));
  return (
    <table className="-m-2 w-[calc(100%+1rem)] table-fixed border-separate border-spacing-2">
      <caption className="sr-only">{caption}</caption>
      <tbody>
        {rows.map((row) => (
          <tr key={row[0].digit}>
            {row.map(({ digit, count }) => {
              const state = !grid
                ? "border-neel-raised bg-neel-raised/60 text-neel-line"
                : count > 0
                  ? "border-haldi bg-haldi text-neel-deep"
                  : "border-dashed border-neel-line text-mist";
              return (
                <td key={digit} className="p-0">
                  <div
                    className={`lo-shu-cell flex aspect-square items-center justify-center rounded-md border-2 font-semibold tabular-nums transition-colors duration-300 ${state} ${count > 2 ? "text-2xl sm:text-3xl" : "text-4xl sm:text-5xl"}`}
                  >
                    <span aria-hidden="true" className="px-1 text-center leading-none break-all">
                      {String(digit).repeat(Math.max(count, 1))}
                    </span>
                    <span className="sr-only">{grid ? describeCell(digit, count) : digit}</span>
                  </div>
                </td>
              );
            })}
          </tr>
        ))}
      </tbody>
    </table>
  );
}
