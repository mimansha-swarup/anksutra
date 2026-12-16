import { THEME_COLORS, type CardTheme } from "./themes";

const WIDTH = 1080;
const HEIGHT = 1920;
const IVORY = "#f4f1ea";
const MIST = "#c9c2db";
const FAINT = "#9c94b4";
const NIGHT = "#0b0817";

/** The soft light behind the number. Matches .story in globals.css. */
const GLOWS: Record<CardTheme, string> = { gold: "#3b2a12", rose: "#4a1c2e", teal: "#0e3b3a" };

/** Instagram covers roughly the top and bottom 250px with its own buttons, so nothing sits there. */
const ORBIT = { x: WIDTH / 2, y: 1000, size: 777 };

export type CardText = {
  name: string;
  number: number;
  /** "Bhagyank 2" */
  label: string;
  title: string;
  keywords: string;
  findYours: string;
};

/** Draws the story card on this device, so the name isn't sent anywhere. `fontFamily` is the page's own. */
export async function drawCard(text: CardText, theme: CardTheme, fontFamily: string): Promise<Blob> {
  const words = Object.values(text).join(" ");
  await Promise.all([500, 700].map((weight) => document.fonts.load(`${weight} 100px ${fontFamily}`, words)));

  const canvas = document.createElement("canvas");
  canvas.width = WIDTH;
  canvas.height = HEIGHT;
  const context = canvas.getContext("2d");
  if (!context) throw new Error("This browser can't draw on a canvas");
  const color = THEME_COLORS[theme];

  drawSky(context, GLOWS[theme]);
  drawOrbit(context, text.number, color);

  /** Centred on `y`, and made smaller if it is too wide for the card. */
  const write = (line: string, y: number, size: number, weight: number, fill: string) => {
    context.font = `${weight} ${size}px ${fontFamily}`;
    const scale = Math.min(1, 960 / context.measureText(line).width);
    context.font = `${weight} ${size * scale}px ${fontFamily}`;
    context.textAlign = "center";
    context.textBaseline = "middle";
    context.fillStyle = fill;
    context.fillText(line, WIDTH / 2, y);
  };
  write("AnkSutra", 283, 52, 700, IVORY);
  write(text.name, 436, 120, 700, IVORY);
  write(text.label, 540, 44, 500, MIST);
  write(text.title, 1480, 76, 700, color);
  write(text.keywords, 1560, 40, 500, MIST);
  write(text.findYours, 1645, 36, 500, FAINT);

  // "middle" is the middle of the font's line, not of the digit, so the digit is measured.
  context.font = `700 420px ${fontFamily}`;
  context.textBaseline = "alphabetic";
  context.fillStyle = color;
  const digit = String(text.number);
  const { actualBoundingBoxAscent, actualBoundingBoxDescent } = context.measureText(digit);
  context.fillText(digit, ORBIT.x, ORBIT.y + (actualBoundingBoxAscent - actualBoundingBoxDescent) / 2);

  return new Promise((resolve, reject) =>
    canvas.toBlob((blob) => (blob ? resolve(blob) : reject(new Error("The card couldn't be saved"))), "image/png"),
  );
}

function dot(context: CanvasRenderingContext2D, x: number, y: number, radius: number, fill: string, opacity = 1) {
  context.globalAlpha = opacity;
  context.fillStyle = fill;
  context.beginPath();
  context.arc(x, y, radius, 0, 2 * Math.PI);
  context.fill();
  context.globalAlpha = 1;
}

/** A glow and a fixed scatter of stars, so a card looks the same every time. */
function drawSky(context: CanvasRenderingContext2D, glow: string) {
  context.fillStyle = NIGHT;
  context.fillRect(0, 0, WIDTH, HEIGHT);
  const light = context.createRadialGradient(ORBIT.x, ORBIT.y, 0, ORBIT.x, ORBIT.y, 900);
  light.addColorStop(0, glow);
  light.addColorStop(1, `${glow}00`);
  context.fillStyle = light;
  context.fillRect(0, 0, WIDTH, HEIGHT);
  for (let i = 0; i < 90; i++) {
    const x = ((i * 0.618034) % 1) * WIDTH;
    const y = ((i * 0.754878 + 0.13) % 1) * HEIGHT;
    dot(context, x, y, 1 + (i % 4) * 0.6, IVORY, 0.2 + (i % 5) * 0.12);
  }
}

/** The same nine beads as <Orbit>, with the number's own planet lit. */
function drawOrbit(context: CanvasRenderingContext2D, lit: number, color: string) {
  const { x, y, size } = ORBIT;
  const radius = size * 0.45;
  const ring = (ringRadius: number, opacity: number, dash: number[]) => {
    context.globalAlpha = opacity;
    context.strokeStyle = color;
    context.lineWidth = 2;
    context.setLineDash(dash);
    context.beginPath();
    context.arc(x, y, ringRadius, 0, 2 * Math.PI);
    context.stroke();
    context.setLineDash([]);
    context.globalAlpha = 1;
  };
  ring(radius, 0.45, []);
  ring(radius * 0.86, 0.3, [4, 14]);
  for (let digit = 1; digit <= 9; digit++) {
    const angle = ((digit - 1) / 9) * 2 * Math.PI - Math.PI / 2;
    const beadX = x + radius * Math.cos(angle);
    const beadY = y + radius * Math.sin(angle);
    if (digit === lit) {
      dot(context, beadX, beadY, size * 0.048, color, 0.14);
      dot(context, beadX, beadY, size * 0.034, color, 0.28);
      dot(context, beadX, beadY, size * 0.021, color);
    } else {
      dot(context, beadX, beadY, size * 0.011 + 1, color);
      dot(context, beadX, beadY, size * 0.011 - 1, NIGHT);
    }
  }
}
