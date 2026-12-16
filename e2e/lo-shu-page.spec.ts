import { expect, test } from "@playwright/test";

test("the Lo Shu page fills the grid and marks your readings", async ({ page }) => {
  const requests: string[] = [];
  await page.goto("/en/lo-shu-grid", { waitUntil: "networkidle" });
  page.on("request", (request) => requests.push(request.url()));
  await expect(page.getByText("Yours", { exact: true })).toHaveCount(0);

  await page.getByLabel("Date of birth").fill("1995-08-15");
  const square = page.getByRole("table", { name: "Your Lo Shu grid" });
  await expect(square.getByText("9: Appears twice")).toBeAttached();
  await expect(square.getByText("4: Not in your grid")).toBeAttached();
  for (const name of ["Practical plane", "Will plane", "Silver Raj Yog"]) {
    await expect(page.getByRole("link", { name })).toBeVisible();
  }
  for (const digit of ["3", "4", "7"]) await expect(page.getByRole("link", { name: digit, exact: true })).toBeVisible();

  // One reading for each of the nine numbers.
  await expect(page.getByText("Yours", { exact: true })).toHaveCount(9);
  await expect(page.locator("#number-9 dt", { hasText: "Yours" })).toHaveText("99Yours");
  await expect(page.locator("#number-4 dt", { hasText: "Yours" })).toHaveText("No 4Yours");
  await expect(page.locator("#will")).toContainText("Complete");
  await expect(page.locator("#mental")).toContainText("2 of 3");

  // The page promises that the date isn't sent anywhere.
  expect(page.url()).not.toContain("1995");
  expect(requests.filter((url) => url.includes("1995"))).toEqual([]);
});

test("a date that can't be right is explained after leaving the field", async ({ page }) => {
  await page.goto("/en/lo-shu-grid", { waitUntil: "networkidle" });
  const field = page.getByLabel("Date of birth");
  await field.fill("1850-01-01");
  await expect(field).not.toHaveAttribute("aria-invalid");
  await field.blur();
  await expect(field).toHaveAttribute("aria-invalid", "true");
  await expect(page.getByRole("table", { name: "The Lo Shu square" })).toBeVisible();
});

test("the Lo Shu page fits a narrow phone in both languages", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 700 });
  for (const locale of ["en", "hi"]) {
    await page.goto(`/${locale}/lo-shu-grid`);
    // Has one number 7 times, the most of any date so far.
    await page.locator("#d").fill("1911-11-01");
    await expect(page.locator("dt", { hasText: locale === "en" ? "Yours" : "आपका" })).toHaveCount(9);
    expect(await page.evaluate(() => document.documentElement.scrollWidth), locale).toBeLessThanOrEqual(320);
  }
});

test.describe("without JavaScript", () => {
  test.use({ javaScriptEnabled: false });

  test("the whole guide can still be read", async ({ page }) => {
    await page.goto("/en/lo-shu-grid");
    await expect(page.locator("noscript p")).toBeVisible();
    await expect(page.getByText("A stronger gift than a single 2.")).toBeVisible();
    await expect(page.getByRole("heading", { name: "Golden Raj Yog" })).toBeVisible();
  });
});
