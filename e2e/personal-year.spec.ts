import { expect, test } from "@playwright/test";

test("a birth date lights up this year and dates the rest of the cycle", async ({ page }) => {
  await page.clock.setFixedTime(new Date("2026-12-16T06:00:00Z"));
  await page.goto("/en/personal-year", { waitUntil: "networkidle" });
  const requests: string[] = [];
  page.on("request", (request) => requests.push(request.url()));
  const ring = page.getByRole("navigation", { name: "The nine-year cycle" });
  await expect(ring.locator("[aria-current]")).toHaveCount(0);

  await page.getByLabel("Date of birth").fill("1995-08-15");
  await expect(ring.locator("[aria-current]")).toHaveAccessibleName("Personal Year 6, 2026");
  await expect(ring.getByRole("link", { name: "Personal Year 9, 2029" })).toBeVisible();
  await expect(ring.getByRole("link", { name: "Personal Year 5, 2034" })).toBeVisible();
  await expect(page.getByText("In 2026 you are in Personal Year 6")).toBeVisible();
  await expect(page.getByText("Your next cycle starts in 2030.")).toBeVisible();
  expect(page.url()).not.toContain("1995");
  expect(requests.filter((url) => url.includes("1995"))).toEqual([]);

  await page.getByRole("link", { name: "Full meaning", exact: true }).click();
  await expect(page).toHaveURL("/en/personal-year/6");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Personal Year 6: Home and care");
  await expect(page.getByText("1 + 5 + 0 + 8 + 2 + 0 + 2 + 6 = 24")).toBeVisible();
});

test("the year turns over at midnight in India", async ({ page }) => {
  await page.clock.setFixedTime(new Date("2026-12-31T18:30:00Z"));
  await page.goto("/en/personal-year");
  await page.getByLabel("Date of birth").fill("1995-08-15");
  await expect(page.getByText("In 2027 you are in Personal Year 7")).toBeVisible();
});

test("the profile links to the Personal Year, in both languages", async ({ page }) => {
  await page.goto("/en/report?n=Ram&d=1995-08-15#profile");
  await expect(page.getByRole("link", { name: /Full meaning: Personal Year/ })).toHaveAttribute("href", /^\/en\/personal-year\/\d$/);
  await page.goto("/hi/report?n=Ram&d=1995-08-15#profile");
  const href = await page.getByRole("link", { name: /नौ साल का चक्र: व्यक्तिगत वर्ष/ }).getAttribute("href");
  expect(href).toMatch(/^\/hi\/personal-year#year-\d$/);
  await page.goto(href!);
  await expect(page.locator(href!.slice(href!.indexOf("#")))).toBeInViewport();
});

test("switching language on a Personal Year page keeps the year", async ({ page }) => {
  await page.goto("/en/personal-year/4");
  await page.getByRole("link", { name: "हिन्दी" }).click();
  await expect(page).toHaveURL("/hi/personal-year#year-4");
});

test("addresses that aren't Personal Years return a 404", async ({ request }) => {
  for (const path of ["/en/personal-year/0", "/en/personal-year/10", "/en/personal-year/04", "/hi/personal-year/4"]) {
    expect((await request.get(path)).status(), path).toBe(404);
  }
});

test("the About page answers the question and shows the calculator's own numbers", async ({ page }) => {
  await page.goto("/en/about-numerology");
  await expect(page.getByRole("heading", { name: "Is this real?" })).toBeVisible();
  await expect(page.getByText("No, not in the sense of predicting anything.")).toBeVisible();
  await expect(page.locator("dl > div", { hasText: "Add every digit of the full birth date" }).locator("dd").last()).toHaveText("2");
  await expect(page.getByRole("row", { name: "9 No letters I R" })).toBeVisible();
});

test("the new pages can be reached from any page and fit a narrow phone", async ({ page, request }) => {
  await page.setViewportSize({ width: 320, height: 700 });
  for (const locale of ["en", "hi"]) {
    await page.goto(`/${locale}`);
    for (const path of ["personal-year", "about-numerology"]) {
      await expect(page.locator(`footer a[href="/${locale}/${path}"]`)).toBeVisible();
    }
    for (const path of ["personal-year", "about-numerology", ...(locale === "en" ? ["personal-year/5"] : [])]) {
      await page.goto(`/${locale}/${path}`);
      expect(await page.evaluate(() => document.documentElement.scrollWidth), `${locale}/${path}`).toBeLessThanOrEqual(320);
      for (const link of await page.locator("main a[href^='/']").all()) {
        const href = (await link.getAttribute("href"))!;
        expect((await request.get(href)).status(), href).toBe(200);
      }
    }
  }
});
