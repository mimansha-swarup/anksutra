import { LO_SHU_LAYOUT, loShuPlanes, type LoShuGrid } from "@/lib/numerology";

type Props = {
  grid: LoShuGrid;
  caption: string;
  /** Screen-reader text for a cell, e.g. "5: appears twice". */
  describeCell: (digit: number, count: number) => string;
};

/** Where a digit sits in a square 6 units wide. */
export function placeOf(digit: number): { x: number; y: number } {
  const row = LO_SHU_LAYOUT.findIndex((digits) => (digits as readonly number[]).includes(digit));
  return { x: (LO_SHU_LAYOUT[row] as readonly number[]).indexOf(digit) * 2 + 1, y: row * 2 + 1 };
}

/**
 * The square as a star chart. Numbers you have glow, and repeat as often as they appear. Faint
 * lines show the eight planes, and a plane's line lights up when all three of its numbers are there.
 */
export function LoShuSquare({ grid, caption, describeCell }: Props) {
  const planes = loShuPlanes(grid).map(({ id, digits, status }) => {
    const from = placeOf(digits[0]);
    const to = placeOf(digits[2]);
    return { id, isComplete: status === "complete", ends: { x1: from.x, y1: from.y, x2: to.x, y2: to.y } };
  });

  return (
    <div className="relative">
      <svg aria-hidden="true" viewBox="0 0 6 6" className="absolute inset-0 size-full overflow-visible">
        {planes.map(({ id, ends }) => (
          <line key={id} {...ends} stroke="#8d83b0" strokeOpacity={0.28} strokeWidth={0.015} />
        ))}
        {planes.map(
          ({ id, isComplete, ends }) => isComplete && <line key={id} {...ends} pathLength={1} className="plane-line" />,
        )}
      </svg>
      <table className="relative w-full table-fixed border-collapse">
        <caption className="sr-only">{caption}</caption>
        <tbody>
          {grid.rows.map((row) => (
            <tr key={row[0].digit}>
              {row.map(({ digit, count }) => (
                <td key={digit} className="p-0">
                  <div className="flex aspect-square items-center justify-center">
                    <div className={`star ${count ? "star-lit" : ""} ${count > 3 ? "text-base" : count === 3 ? "text-2xl" : "text-[2rem]"}`}>
                      <span aria-hidden="true" className="px-2 text-center leading-none break-all">
                        {String(digit).repeat(Math.max(count, 1))}
                      </span>
                      <span className="sr-only">{describeCell(digit, count)}</span>
                    </div>
                  </div>
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
