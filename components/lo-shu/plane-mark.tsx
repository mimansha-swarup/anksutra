import { LO_SHU_LAYOUT } from "@/lib/numerology";
import { placeOf } from "./lo-shu-square";

type Props = { digits: readonly number[]; missing: readonly number[] };

/** A plane's place in the square: its three stars, hollow where the number is missing. */
export function PlaneMark({ digits, missing }: Props) {
  const from = placeOf(digits[0]);
  const to = placeOf(digits[2]);
  return (
    <svg aria-hidden="true" viewBox="0 0 6 6" className="size-16 flex-none text-gold">
      <line x1={from.x} y1={from.y} x2={to.x} y2={to.y} stroke="currentColor" strokeWidth={0.1} strokeOpacity={missing.length ? 0.3 : 1} />
      {LO_SHU_LAYOUT.flat().map((digit) => {
        const { x, y } = placeOf(digit);
        if (!digits.includes(digit)) return <circle key={digit} cx={x} cy={y} r={0.14} fill="#5d5486" />;
        return missing.includes(digit) ? (
          <circle key={digit} cx={x} cy={y} r={0.36} fill="#0b0817" stroke="currentColor" strokeWidth={0.1} />
        ) : (
          <circle key={digit} cx={x} cy={y} r={0.42} fill="currentColor" />
        );
      })}
    </svg>
  );
}
