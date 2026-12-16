import { expect, test } from "@playwright/test";

/** The addresses in the sitemap, as paths on the server being tested. */
async function sitemapPaths(request: import("@playwright/test").APIRequestContext) {
  const xml = await (await request.get("/sitemap.xml")).text();
  return Array.from(xml.matchAll(/<loc>([^<]+)<\/loc>/g), (match) => new URL(match[1]).pathname);
}

test("every page in the sitemap works, with its own title, description and address", async ({ request }) => {
  const paths = await sitemapPaths(request);
  expect(paths).toHaveLength(47); // Four pages in two languages, 30 meanings and nine Personal Years.
  const titles = new Set<string>();
  const descriptions = new Set<string>();
  for (const path of paths) {
    const response = await request.get(path);
    expect(response.status(), path).toBe(200);
    const html = await response.text();
    titles.add(html.match(/<title>([^<]+)<\/title>/)![1]);
    descriptions.add(html.match(/<meta name="description" content="([^"]+)"/)![1]);
    expect(html.match(/<link rel="canonical" href="([^"]+)"/)![1], path).toMatch(new RegExp(`${path}$`));
    expect(html.match(/<h1/g), path).toHaveLength(1);
  }
  expect(titles.size).toBe(paths.length);
  expect(descriptions.size).toBe(paths.length);
});

test("every link on the meaning pages leads somewhere", async ({ page, request }) => {
  const links = new Set<string>();
  for (const path of ["/en/bhagyank/4", "/en/moolank/5", "/en/name-number/33", "/en"]) {
    await page.goto(path);
    for (const link of await page.locator("a[href^='/']").all()) links.add((await link.getAttribute("href"))!);
  }
  expect(links.size).toBeGreaterThan(30);
  for (const link of links) expect((await request.get(link)).status(), link).toBe(200);
});

test("a Bhagyank page shows its working and search data", async ({ page }) => {
  await page.goto("/en/bhagyank/2");
  await expect(page).toHaveTitle("Bhagyank 2 meaning: The Peacemaker | AnkSutra");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Bhagyank 2: The Peacemaker");
  await expect(page.getByText("keep adding until one digit is left.")).toBeVisible();
  await expect(page.getByText("The first total can be 11, 20, 29, 38 or 47.")).toBeVisible();

  const data = (await page.locator('script[type="application/ld+json"]').allTextContents()).map((text) => JSON.parse(text));
  expect(data.map((item) => item["@type"])).toEqual(["BreadcrumbList", "FAQPage"]);
  // Search engines require marked-up answers to be on the page too.
  for (const { name, acceptedAnswer } of data[1].mainEntity) {
    await expect(page.getByText(name, { exact: true })).toBeVisible();
    await expect(page.getByText(acceptedAnswer.text, { exact: true })).toBeVisible();
  }
});

test("addresses that aren't pages return a 404", async ({ request }) => {
  for (const path of ["/en/moolank/11", "/en/moolank/05", "/en/bhagyank/11", "/en/life-path-number/7", "/en/name-number/x", "/hi/moolank/5"]) {
    expect((await request.get(path)).status(), path).toBe(404);
  }
});

test("home and the report link to the meanings", async ({ page }) => {
  await page.goto("/en");
  await page.getByText("Seeker", { exact: true }).click();
  await page.getByRole("link", { name: "Full meaning: The Seeker" }).click();
  await expect(page).toHaveURL("/en/bhagyank/7");

  // Master numbers are only ever name numbers.
  await page.goto("/en");
  await page.getByText("Intuitive", { exact: true }).click();
  await expect(page.getByRole("link", { name: "Full meaning: The Intuitive" })).toHaveAttribute("href", "/en/name-number/11");

  await page.goto("/en/report?n=Ram&d=1995-08-15#profile");
  for (const [name, href] of [
    ["Moolank", "/en/moolank/6"],
    ["Bhagyank", "/en/bhagyank/2"],
    ["Name number", "/en/name-number/7"],
  ]) {
    await expect(page.getByRole("link", { name: `Full meaning: ${name}` })).toHaveAttribute("href", href);
  }
});

test("Hindi doesn't link to pages that aren't translated yet", async ({ page }) => {
  await page.goto("/hi");
  await expect(page.locator("a[href*='/bhagyank/']")).toHaveCount(0);
  await page.goto("/en/moolank/5");
  await page.getByRole("link", { name: "हिन्दी" }).click();
  await expect(page).toHaveURL("/hi#numbers");
});

test("meaning pages fit a narrow phone", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 700 });
  for (const path of ["/en/bhagyank/9", "/en/moolank/2", "/en/name-number/33"]) {
    await page.goto(path);
    expect(await page.evaluate(() => document.documentElement.scrollWidth), path).toBeLessThanOrEqual(320);
  }
});
