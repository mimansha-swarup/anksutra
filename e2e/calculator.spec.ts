import { expect, test, type Page } from "@playwright/test";

const REPORT = "/en/report?n=Ram&d=1995-08-15&s=chaldean";

async function fillAndSubmit(page: Page, name: string, birthDate: string) {
  await page.getByLabel("Full name").fill(name);
  await page.getByLabel("Date of birth").fill(birthDate);
  await page.getByRole("button", { name: "Show my numbers" }).click();
}

const token = (page: Page) => page.locator(".working-token").last();

test("sends / to the language the browser asks for", async ({ browser }) => {
  for (const [locale, path] of [["hi-IN", "/hi"], ["en-IN", "/en"], ["ta-IN", "/en"]]) {
    const context = await browser.newContext({ locale });
    const page = await context.newPage();
    await page.goto("/");
    expect(new URL(page.url()).pathname).toBe(path);
    await expect(page.locator("html")).toHaveAttribute("lang", path.slice(1));
    await context.close();
  }
});

test("calculates a report from the form", async ({ page }) => {
  const problems: string[] = [];
  page.on("pageerror", (error) => problems.push(error.message));
  page.on("console", (message) => message.type() === "error" && problems.push(message.text()));

  await page.goto("/en");
  await fillAndSubmit(page, "Ram", "1995-08-15");
  await expect(page).toHaveURL(REPORT);
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Ram");
  await expect(token(page)).toHaveCSS("opacity", "1");
  await expect(token(page)).toHaveText("11");
  await expect(page.getByText("Missing: 3, 4, 7")).toBeVisible();
  expect(problems).toEqual([]);
});

test("fills the Lo Shu square while the date is typed", async ({ page }) => {
  await page.goto("/en");
  const five = page.getByRole("cell").nth(4);
  await expect(page.getByText("its digits will fill this square")).toBeVisible();
  await page.getByLabel("Date of birth").fill("1995-08-15");
  await expect(five).toContainText("5: appears 2 times");
});

test("fills the square when the date was entered before JavaScript loaded", async ({ page }) => {
  let release = () => {};
  const held = new Promise<void>((resolve) => (release = resolve));
  await page.route("**/_next/static/chunks/*.js", async (route) => {
    await held;
    await route.continue();
  });
  await page.goto("/en", { waitUntil: "commit" });
  await page.getByLabel("Date of birth").fill("1995-08-15");
  release();
  await expect(page.getByRole("cell").nth(4)).toContainText("5: appears 2 times");
});

test("explains what is wrong and focuses the first problem", async ({ page }) => {
  await page.goto("/en");
  await page.waitForFunction(() => document.querySelector("form")?.noValidate);
  await fillAndSubmit(page, "", "2999-01-01");
  await expect(page).toHaveURL("/en");
  await expect(page.getByLabel("Full name")).toBeFocused();
  await expect(page.getByText("Enter your name using letters.")).toBeVisible();
  await expect(page.getByText("Enter a date that isn't in the future.")).toBeVisible();
});

test("shows how a Hindi name will be read", async ({ page }) => {
  await page.goto("/hi");
  await page.getByLabel("पूरा नाम").fill("राम शर्मा");
  await expect(page.getByText("Ram Sharma")).toBeVisible();
});

test("a bad report link shows the form with errors", async ({ page }) => {
  await page.goto("/en/report?n=Ram&d=1995-02-31");
  await expect(page.getByRole("heading", { name: "Check your details" })).toBeVisible();
  await expect(page.getByText("Enter a real date")).toBeVisible();
  await expect(page.getByLabel("Full name")).toHaveValue("Ram");
});

test("switching language or letter values keeps the report", async ({ page }) => {
  await page.goto(REPORT);
  await page.getByRole("link", { name: "Switch to Pythagorean" }).click();
  await expect(page).toHaveURL("/en/report?n=Ram&d=1995-08-15&s=pythagorean");
  await page.getByRole("link", { name: "हिन्दी" }).click();
  await expect(page).toHaveURL("/hi/report?n=Ram&d=1995-08-15&s=pythagorean");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Ram");
});

test("the working can be skipped and replayed", async ({ page }) => {
  await page.goto("/en/report?n=Ram&d=1999-09-29");
  await page.getByRole("button", { name: "Skip" }).click();
  await expect(token(page)).toHaveCSS("opacity", "1", { timeout: 300 });
  await page.getByRole("button", { name: "Replay" }).click();
  await expect(page.getByRole("button", { name: "Skip" })).toBeVisible();
  await expect(page.getByRole("button", { name: "Replay" })).toBeVisible();
});

test("report responses protect personal data", async ({ request }) => {
  const response = await request.get(REPORT);
  const headers = response.headers();
  expect(headers["referrer-policy"]).toBe("no-referrer");
  expect(headers["cache-control"]).toContain("no-store");
  expect(headers["x-robots-tag"]).toBe("noindex");
  expect(headers["link"] ?? "").not.toContain("Ram");
  expect(headers["set-cookie"]).toBeUndefined();
});

test("unknown pages return a 404", async ({ page }) => {
  const response = await page.goto("/en/nothing-here");
  expect(response?.status()).toBe(404);
  await expect(page.getByRole("heading", { name: "This page doesn't exist" })).toBeVisible();
});

test("nothing scrolls sideways on a narrow phone", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 700 });
  for (const path of ["/en", "/hi", "/hi/report?n=Venkatanarasimharajuvaripeta+Subramaniam&d=1999-09-29"]) {
    await page.goto(path);
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(320);
  }
});

test.describe("without JavaScript", () => {
  test.use({ javaScriptEnabled: false });

  test("the form and the full working still work", async ({ page }) => {
    await page.goto("/en");
    await fillAndSubmit(page, "Ram", "1995-08-15");
    await expect(page).toHaveURL(REPORT);
    await expect(token(page)).toHaveCSS("opacity", "1");
    await expect(page.getByRole("button", { name: "Skip" })).toBeHidden();
  });
});

test.describe("with reduced motion", () => {
  test.use({ contextOptions: { reducedMotion: "reduce" } });

  test("the working appears at once, with no controls", async ({ page }) => {
    await page.goto(REPORT, { waitUntil: "commit" });
    await expect(token(page)).toHaveCSS("opacity", "1", { timeout: 500 });
    await expect(page.locator(".working-control")).toBeHidden();
  });
});
