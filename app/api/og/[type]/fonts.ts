/**
 * The image library can't use next/font, so it needs the files. Keep each line in exactly this shape:
 * the build looks for `fetch(new URL("…", import.meta.url)).then(…arrayBuffer())` and puts the font
 * in its place. Written any other way, it works in dev and fails once deployed.
 */
export async function loadCardFonts() {
  const [medium, bold, hindiMedium, hindiBold] = await Promise.all([
    fetch(new URL("./fonts/space-grotesk-medium.ttf", import.meta.url)).then((res) => res.arrayBuffer()),
    fetch(new URL("./fonts/space-grotesk-bold.ttf", import.meta.url)).then((res) => res.arrayBuffer()),
    fetch(new URL("./fonts/noto-sans-devanagari-medium.ttf", import.meta.url)).then((res) => res.arrayBuffer()),
    fetch(new URL("./fonts/noto-sans-devanagari-bold.ttf", import.meta.url)).then((res) => res.arrayBuffer()),
  ]);
  return [
    { name: "Space Grotesk", data: medium, weight: 500 as const },
    { name: "Space Grotesk", data: bold, weight: 700 as const },
    { name: "Noto Sans Devanagari", data: hindiMedium, weight: 500 as const },
    { name: "Noto Sans Devanagari", data: hindiBold, weight: 700 as const },
  ];
}
