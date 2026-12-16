/** Runs after the build, for the files vinext's static export leaves out. */
import { copyFileSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { runnerImport } from "vite";

const root = fileURLToPath(new URL("..", import.meta.url));
const load = async (file) =>
  (await runnerImport(`${root}${file}`, { configFile: false, logLevel: "error", resolve: { alias: { "@": root } } })).module
    .default();

const pages = await load("app/sitemap.ts");
const entries = pages.map(({ url, alternates }) => {
  const links = Object.entries(alternates?.languages ?? {})
    .map(([code, href]) => `<xhtml:link rel="alternate" hreflang="${code}" href="${href}"/>`)
    .join("");
  return `<url><loc>${url}</loc>${links}</url>`;
});
writeFileSync(
  `${root}dist/client/sitemap.xml`,
  `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">\n${entries.join("\n")}\n</urlset>\n`,
);

const { rules, sitemap } = await load("app/robots.ts");
writeFileSync(`${root}dist/client/robots.txt`, `User-agent: ${rules.userAgent}\nAllow: ${rules.allow}\n\nSitemap: ${sitemap}\n`);
// For unknown addresses outside /en and /hi. vinext's own is a bare page without our layout.
copyFileSync(`${root}dist/client/en/404.html`, `${root}dist/client/404.html`);
console.log(`  Wrote robots.txt and a sitemap of ${pages.length} pages.`);
