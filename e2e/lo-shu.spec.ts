import { expect, test } from "@playwright/test";

const open = (locale: string, query: string) => `/${locale}/report?${query}#profile`;

test("the Lo Shu tab explains the planes and each number by how often it appears", async ({ page }) => {
  // 22 February 2002: lots of 2s, with Moolank 4 and Bhagyank 1.
  await page.goto(open("en", "n=Ram&d=2002-02-22"));
  await page.getByRole("tab", { name: "Lo Shu grid" }).click();
  const panel = page.getByRole("tabpanel", { name: "Lo Shu grid" });

  await expect(panel.getByRole("heading", { name: "Emotional plane" })).toBeVisible();
  const planes = panel.locator("section").first().getByRole("listitem");
  await expect(planes).toHaveCount(8);
  await expect(planes.filter({ hasText: "Emotional plane" })).toContainText("Empty");
  await expect(planes.filter({ hasText: "Mental plane" })).toContainText("You have 4 and 2. 9 is missing");

  await expect(planes.filter({ hasText: "Golden Raj Yog" })).toContainText("this line isn't counted");

  const two = panel.getByRole("listitem").filter({ hasText: "Intuition and sensitivity" });
  await expect(two).toContainText("Appears 5 times");
  await expect(two.getByText("Emotion at full volume.").first()).toBeVisible();
  await two.getByText("Compare every reading of 2").click();
  await expect(two.getByText("A stronger gift than a single 2.")).toBeVisible();
  await expect(two.locator("dt", { hasText: "2222 or more" })).toContainText("Yours");
});

test("completed planes are named at the top", async ({ page }) => {
  await page.goto(open("en", "n=Ram&d=1995-08-15"));
  await page.getByRole("tab", { name: "Lo Shu grid" }).click();
  await expect(page.getByText("Complete planes: Practical plane, Will plane and Silver Raj Yog.")).toBeVisible();
});

test("the Lo Shu tab is in Hindi too, and fits a narrow phone", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 700 });
  await page.goto(open("hi", "n=Ram&d=2002-02-22"));
  await page.getByRole("tab", { name: "लो शू ग्रिड" }).click();
  await expect(page.getByRole("heading", { name: "मानसिक तल" })).toBeVisible();
  await page.getByText("2 के सभी अर्थ देखें").click();
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(320);
});
