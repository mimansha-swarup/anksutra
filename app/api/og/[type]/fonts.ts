/** The site's display font. The image library can't use next/font, so it needs the files. */
export async function loadCardFonts() {
  const [medium, bold] = await Promise.all([
    fetch(new URL("./fonts/space-grotesk-medium.ttf", import.meta.url)).then((res) => res.arrayBuffer()),
    fetch(new URL("./fonts/space-grotesk-bold.ttf", import.meta.url)).then((res) => res.arrayBuffer()),
  ]);
  return [
    { name: "Space Grotesk", data: medium, weight: 500 as const },
    { name: "Space Grotesk", data: bold, weight: 700 as const },
  ];
}
