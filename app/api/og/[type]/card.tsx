import { singleDigit } from "@/content/meanings";
import type { Meaning } from "@/i18n/meanings";
import { CARD_SIZES, THEME_COLORS, type CardInput, type CardTheme, type CardType } from "@/lib/share-card";

const IVORY = "#f4f1ea";
const MIST = "#c9c2db";
const FAINT = "#9c94b4";

/** The soft light behind the number. Matches .story in globals.css. */
const GLOWS: Record<CardTheme, string> = { gold: "#3b2a12", rose: "#4a1c2e", teal: "#0e3b3a" };

type CardProps = Omit<CardInput, "theme"> & {
  type: CardType;
  theme: CardTheme;
  meaning: Meaning;
  host: string;
};

/**
 * Drawn by Satori, not a browser: use flexbox only, and give each text div exactly one string.
 * Draw shapes as SVG. A symbol the font lacks would be fetched from Google.
 */
export function Card({ type, name, number, theme, meaning, host }: CardProps) {
  const { width, height, numberSize } = CARD_SIZES[type];
  const isStory = type === "story";
  const orbitSize = numberSize * 1.85;

  const brand = <div style={{ fontSize: isStory ? 52 : 34, fontWeight: 700, color: IVORY }}>AnkSutra</div>;
  const owner = (
    <div style={{ display: "flex", flexDirection: "column", alignItems: isStory ? "center" : "flex-start" }}>
      <div style={{ fontSize: nameSize(name, type), fontWeight: 700, color: IVORY }}>{name}</div>
      <div style={{ fontSize: isStory ? 44 : 30, color: MIST }}>{`Bhagyank ${number}`}</div>
    </div>
  );
  const orbit = (
    <div
      style={{
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        position: "relative",
        width: orbitSize,
        height: orbitSize,
      }}
    >
      <Orbit size={orbitSize} lit={singleDigit(number)} color={THEME_COLORS[theme]} />
      <div style={{ fontSize: numberSize, fontWeight: 700, lineHeight: 1, color: THEME_COLORS[theme] }}>
        {String(number)}
      </div>
    </div>
  );
  const reading = (
    <div style={{ display: "flex", flexDirection: "column", alignItems: isStory ? "center" : "flex-start" }}>
      <div style={{ fontSize: isStory ? 76 : 46, fontWeight: 700, color: THEME_COLORS[theme] }}>
        {meaning.title}
      </div>
      <div style={{ fontSize: isStory ? 40 : 27, color: MIST }}>{meaning.keywords}</div>
    </div>
  );
  const invite = <div style={{ fontSize: isStory ? 36 : 24, color: FAINT }}>{`Find yours at ${host}`}</div>;

  return (
    <div
      style={{
        position: "relative",
        display: "flex",
        width,
        height,
        fontFamily: "Space Grotesk",
        fontWeight: 500,
        background: "#0b0817",
      }}
    >
      <Sky type={type} glow={GLOWS[theme]} />
      {isStory ? (
        // Instagram covers roughly the top and bottom 250px with its own buttons.
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "space-between",
            width,
            height,
            padding: "250px 60px",
          }}
        >
          {brand}
          {owner}
          {orbit}
          {reading}
          {invite}
        </div>
      ) : (
        <div style={{ display: "flex", alignItems: "center", width, height, padding: "0 56px", gap: 60 }}>
          {orbit}
          <div style={{ display: "flex", flexDirection: "column", justifyContent: "space-between", height: 500 }}>
            {brand}
            {owner}
            {reading}
            {invite}
          </div>
        </div>
      )}
    </div>
  );
}

/** Shrinks long names so even 20 wide letters stay on the card. */
function nameSize(name: string, type: CardType): number {
  const [largest, room] = type === "story" ? [120, 960] : [76, 500];
  return Math.min(largest, Math.floor(room / name.length));
}

/** Nine beads for the nine planets of Indian numerology, with the number's own planet lit. */
function Orbit({ size, lit, color }: { size: number; lit: number; color: string }) {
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

/** A glow and a fixed scatter of stars, so the same address always gives the same picture. */
function Sky({ type, glow }: { type: CardType; glow: string }) {
  const { width, height } = CARD_SIZES[type];
  const [x, y, radius] = type === "story" ? [width / 2, height / 2, 900] : [306, height / 2, 620];
  const stars = Array.from({ length: type === "story" ? 90 : 45 }, (_, i) => ({
    x: ((i * 0.618034) % 1) * width,
    y: ((i * 0.754878 + 0.13) % 1) * height,
    r: 1 + (i % 4) * 0.6,
    opacity: 0.2 + (i % 5) * 0.12,
  }));

  return (
    <svg
      width={width}
      height={height}
      viewBox={`0 0 ${width} ${height}`}
      style={{ position: "absolute", top: 0, left: 0 }}
    >
      <defs>
        <radialGradient id="glow" gradientUnits="userSpaceOnUse" cx={x} cy={y} r={radius}>
          <stop offset="0" stopColor={glow} />
          <stop offset="1" stopColor={glow} stopOpacity="0" />
        </radialGradient>
      </defs>
      <rect width={width} height={height} fill="url(#glow)" />
      {stars.map((star, i) => (
        <circle key={i} cx={star.x} cy={star.y} r={star.r} fill={IVORY} fillOpacity={star.opacity} />
      ))}
    </svg>
  );
}
