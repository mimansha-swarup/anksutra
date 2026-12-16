import type { LoShuGrid } from "@/lib/numerology";

type Props = {
  grid: LoShuGrid;
  caption: string;
  /** Screen-reader text for a cell, e.g. "5: appears twice". */
  describeCell: (digit: number, count: number) => string;
};

/** A 3×3 table. Digits you have are filled, and repeat as often as they appear. */
export function LoShuSquare({ grid, caption, describeCell }: Props) {
  return (
    <table className="-m-2.5 w-[calc(100%+1.25rem)] table-fixed border-separate border-spacing-2.5">
      <caption className="sr-only">{caption}</caption>
      <tbody>
        {grid.rows.map((row) => (
          <tr key={row[0].digit}>
            {row.map(({ digit, count }) => (
              <td key={digit} className="p-0">
                <div
                  className={`flex aspect-square items-center justify-center rounded-[0.875rem] border font-display font-bold ${
                    count > 0 ? "border-gold/33 bg-raised text-gold" : "border-dashed border-[#6b5f9a] text-[#8d83b0]"
                  } ${count > 3 ? "text-xl" : "text-[1.625rem]"}`}
                >
                  <span aria-hidden="true" className="px-1 text-center leading-none break-all">
                    {String(digit).repeat(Math.max(count, 1))}
                  </span>
                  <span className="sr-only">{describeCell(digit, count)}</span>
                </div>
              </td>
            ))}
          </tr>
        ))}
      </tbody>
    </table>
  );
}
