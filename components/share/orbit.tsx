/**
 * Nine beads for the nine planets of Indian numerology, with the number's own planet lit.
 * Used by the page and by the downloaded image, so keep to plain SVG shapes.
 */
export function Orbit({ size, lit, color }: { size: number; lit: number; color: string }) {
  const centre = size / 2;
  const radius = size * 0.45;
  const beads = Array.from({ length: 9 }, (_, i) => {
    const angle = (i / 9) * 2 * Math.PI - Math.PI / 2;
    return { digit: i + 1, x: centre + radius * Math.cos(angle), y: centre + radius * Math.sin(angle) };
  });

  return (
    <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} style={{ position: "absolute", top: 0, left: 0 }}>
      <circle cx={centre} cy={centre} r={radius} fill="none" stroke={color} strokeOpacity={0.45} strokeWidth={2} />
      <circle
        cx={centre}
        cy={centre}
        r={radius * 0.86}
        fill="none"
        stroke={color}
        strokeOpacity={0.3}
        strokeWidth={2}
        strokeDasharray="4 14"
      />
      {beads.map(({ digit, x, y }) =>
        digit === lit ? (
          <g key={digit}>
            <circle cx={x} cy={y} r={size * 0.048} fill={color} fillOpacity={0.14} />
            <circle cx={x} cy={y} r={size * 0.034} fill={color} fillOpacity={0.28} />
            <circle cx={x} cy={y} r={size * 0.021} fill={color} />
          </g>
        ) : (
          <circle key={digit} cx={x} cy={y} r={size * 0.011} fill="#0b0817" stroke={color} strokeWidth={2} />
        ),
      )}
    </svg>
  );
}
