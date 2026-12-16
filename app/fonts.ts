import { Inter, Noto_Sans_Devanagari, Space_Grotesk } from "next/font/google";

const inter = Inter({ subsets: ["latin"], display: "swap", variable: "--font-inter" });
const spaceGrotesk = Space_Grotesk({ subsets: ["latin"], display: "swap", variable: "--font-space-grotesk" });
const devanagari = Noto_Sans_Devanagari({
  subsets: ["devanagari"],
  display: "swap",
  variable: "--font-devanagari",
  preload: false,
});

/** Classes for <html>. English pages use the device's own Devanagari font for their few Hindi words. */
export function fontClasses(locale: string): string {
  const latin = `${inter.variable} ${spaceGrotesk.variable}`;
  return locale === "hi" ? `${latin} ${devanagari.variable}` : latin;
}
