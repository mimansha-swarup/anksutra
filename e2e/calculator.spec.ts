import { readFile } from "node:fs/promises";
import { expect, test, type Page } from "@playwright/test";

const REPORT = "/en/report#n=Ram&d=1995-08-15&s=chaldean";
const SEEN = `${REPORT}&seen=1`;

async function fillAndSubmit(page: Page, name: string, birthDate: string) {
  await page.getByLabel("Full name").fill(name);
  await page.getByLabel("Date of birth").fill(birthDate);
  await page.getByRole("button", { name: "Show my numbers" }).click();
}

const reveal = (page: Page) => page.locator(".reveal");
const lastStep = (page: Page) => page.locator(".working li").last();

test("sends / to the language the browser asks for", async ({ browser }) => {
  for (const [locale, path] of [["hi-IN", "/hi"], ["en-IN", "/en"], ["ta-IN", "/en"]]) {
    const context = await browser.newContext({ locale });
    const page = await context.newPage();
    await page.goto("/");
    await expect(page).toHaveURL(path);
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
  await expect(reveal(page)).toBeVisible();
  await expect(reveal(page)).toBeHidden({ timeout: 10_000 });
  // A reload doesn't play it again.
  await expect(page).toHaveURL(SEEN);
  await expect(lastStep(page)).toContainText("2");
  await page.getByRole("tab", { name: "Lo Shu grid" }).click();
  await expect(page.getByRole("list", { name: "Missing:" }).getByRole("listitem")).toHaveText(["3", "4", "7"]);
  await expect(page.getByRole("cell").nth(4)).toContainText("5: appears 2 times");
  expect(problems).toEqual([]);
});

const preview = (page: Page) => page.locator("form dd");

test("previews three numbers while the form is filled in", async ({ page }) => {
  await page.goto("/en");
  await page.getByLabel("Full name").fill("Aarav Sharma");
  await expect(preview(page)).toHaveCount(0);
  await page.getByLabel("Date of birth").fill("1995-08-15");
  await expect(preview(page)).toHaveText(["6", "2", "9"]);
  await page.getByText("Pythagorean", { exact: true }).click();
  await expect(preview(page)).toHaveText(["6", "2", "4"]);
});

test("opens one number's meaning at a time", async ({ page }) => {
  await page.goto("/en");
  await page.getByText("Seeker", { exact: true }).click();
  await expect(page.getByRole("heading", { name: "The Seeker" })).toBeInViewport();
  await page.getByText("Master Builder", { exact: true }).click();
  await expect(page.getByRole("heading", { name: "The Master Builder" })).toBeInViewport();
  await expect(page.getByRole("heading", { name: "The Seeker" })).toBeHidden();
});

test("previews the numbers when the details were entered before JavaScript loaded", async ({ page }) => {
  let release = () => {};
  const held = new Promise<void>((resolve) => (release = resolve));
  await page.route("**/_next/static/chunks/*.js", async (route) => {
    await held;
    await route.continue();
  });
  await page.goto("/en", { waitUntil: "commit" });
  await page.getByLabel("Full name").fill("Aarav Sharma");
  await page.getByLabel("Date of birth").fill("1995-08-15");
  release();
  await expect(preview(page)).toHaveText(["6", "2", "9"]);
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
  await page.goto("/en/report#n=Ram&d=1995-02-31");
  await expect(page.getByRole("heading", { name: "Check your details" })).toBeVisible();
  await expect(page.getByText("Enter a real date")).toBeVisible();
  await expect(page.getByLabel("Full name")).toHaveValue("Ram");
});

test("switching language or letter values keeps the report", async ({ page }) => {
  await page.goto(REPORT);
  await page.getByRole("link", { name: "Pythagorean" }).click();
  await expect(page).toHaveURL("/en/report#n=Ram&d=1995-08-15&s=pythagorean&seen=1");
  await expect(reveal(page)).toBeHidden({ timeout: 300 });
  await page.getByRole("link", { name: "हिन्दी" }).click();
  await expect(page).toHaveURL("/hi/report#n=Ram&d=1995-08-15&s=pythagorean&seen=1");
  await expect(reveal(page)).toBeHidden({ timeout: 300 });
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Ram");
});

test("the reveal can be skipped with a click or the keyboard", async ({ page }) => {
  await page.goto("/en/report#n=Ram&d=1999-09-29");
  await page.getByRole("button", { name: "Skip animation" }).click();
  await expect(reveal(page)).toBeHidden({ timeout: 300 });
  await expect(page.getByRole("heading", { level: 1 })).toBeInViewport();

  await page.goto("/en/report#n=Sita&d=1999-09-29");
  await page.getByRole("button", { name: "Skip animation" }).focus();
  await page.keyboard.press("Tab");
  await expect(reveal(page)).toBeHidden({ timeout: 300 });
  await expect(page.getByRole("link", { name: "Chaldean" })).toBeFocused();
});

test("the skip link is on screen on a small phone", async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 667 });
  await page.goto("/hi/report#n=Ram&d=1999-09-29");
  await expect(page.locator(".reveal button")).toBeInViewport({ ratio: 1 });
});

test("the tabs work with the arrow keys", async ({ page }) => {
  await page.goto(SEEN);
  await page.getByRole("tab", { name: "Core numbers" }).click();
  await page.keyboard.press("ArrowRight");
  await expect(page.getByRole("tab", { name: "Lo Shu grid" })).toBeFocused();
  await expect(page.getByRole("tabpanel", { name: "Lo Shu grid" })).toBeVisible();
  await page.keyboard.press("End");
  await expect(page.getByRole("tabpanel", { name: "Share card" })).toBeVisible();
});

test("sections are fully visible once scrolled to, and panels once slid in", async ({ page }) => {
  await page.goto("/en");
  for (const item of await page.locator(".scroll-in").all()) {
    await item.scrollIntoViewIfNeeded();
    await expect(item).toHaveCSS("opacity", "1");
  }
  await page.goto(SEEN);
  await page.getByRole("tab", { name: "Lo Shu grid" }).click();
  await expect(page.getByRole("tabpanel")).toHaveCSS("opacity", "1");
  await expect(page.getByRole("tabpanel")).toHaveCSS("transform", "none");
});

test("sharing never includes the surname, birth date or report link", async ({ page, context }) => {
  await context.grantPermissions(["clipboard-read", "clipboard-write"]);
  await page.goto("/en/report#n=Aarav+Sharma&d=1995-08-15&seen=1");
  await page.getByRole("tab", { name: "Share card" }).click();
  const card = page.locator(".story");
  await expect(card).toContainText("AnkSutraAaravBhagyank 2");
  await expect(card).not.toContainText("Sharma");
  await page.getByRole("button", { name: "Teal" }).click();
  await expect(card).toHaveAttribute("data-theme", "teal");

  const downloading = page.waitForEvent("download");
  await page.getByRole("button", { name: "Download card" }).click();
  const download = await downloading;
  expect(download.suggestedFilename()).toBe("anksutra-bhagyank-2.png");
  const png = await readFile(await download.path());
  expect(png.subarray(1, 4).toString()).toBe("PNG");
  // A PNG keeps its width and height at bytes 16 and 20.
  expect([png.readUInt32BE(16), png.readUInt32BE(20)]).toEqual([1080, 1920]);

  const href = await page.getByRole("link", { name: "Share on WhatsApp" }).getAttribute("href");
  const message = new URL(href!).searchParams.get("text");
  const home = new URL("/en", page.url()).href;
  expect(message).toBe(`My Bhagyank is 2: The Peacemaker. Find yours: ${home}`);

  await page.getByRole("button", { name: "Copy calculator link" }).click();
  await expect(page.getByText("Link copied")).toBeVisible();
  expect(await page.evaluate(() => navigator.clipboard.readText())).toBe(home);
});

test("a name and birth date are never sent anywhere", async ({ page }) => {
  const sent: string[] = [];
  page.on("request", (request) => sent.push(`${request.url()} ${request.postData() ?? ""} ${JSON.stringify(request.headers())}`));
  await page.goto("/en");
  await fillAndSubmit(page, "Aarav Sharma", "1995-08-15");
  await page.getByRole("button", { name: "Skip animation" }).click();
  await page.getByRole("tab", { name: "Share card" }).click();
  const downloading = page.waitForEvent("download");
  await page.getByRole("button", { name: "Download card" }).click();
  await downloading;
  await page.getByRole("link", { name: "हिन्दी" }).click();
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Aarav Sharma");
  await page.locator('a[href="/hi/personal-year"]').last().click();
  await expect(page).toHaveURL("/hi/personal-year");
  expect(sent.length).toBeGreaterThan(10);
  expect(sent.filter((request) => /aarav|sharma|1995/i.test(request))).toEqual([]);
});

test("the button waits for JavaScript, so the form can't send the details to the server", async ({ browser }) => {
  const context = await browser.newContext({ javaScriptEnabled: false });
  const page = await context.newPage();
  await page.goto("/en");
  await expect(page.getByRole("button", { name: "Show my numbers" })).toBeDisabled();
  await page.getByLabel("Full name").fill("Aarav");
  await page.getByLabel("Date of birth").fill("1995-08-15");
  await page.getByLabel("Full name").press("Enter");
  await expect(page).toHaveURL("/en");
  await context.close();
});

test("links from before the details moved after the # still open", async ({ page }) => {
  await page.goto("/en/report?n=Ram&d=1995-08-15&s=pythagorean#profile");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Ram");
  await expect(page.getByRole("link", { name: "Pythagorean" })).toHaveAttribute("aria-current", "true");
  await expect(reveal(page)).toHaveCount(0);
});

test("editing the details from a profile shows the new one from the top", async ({ page }) => {
  await page.goto(SEEN);
  await page.getByRole("button", { name: "Edit details" }).click();
  await expect(page.getByLabel("Full name")).toBeFocused();
  await fillAndSubmit(page, "Sita", "1999-09-29");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Sita");
  await page.getByRole("button", { name: "Skip animation" }).click();
  await expect(page.getByRole("heading", { level: 1 })).toBeInViewport();
  await page.goBack();
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Ram");
});

test("the profile page is kept out of search results", async ({ request }) => {
  const response = await request.get("/en/report");
  expect(response.headers()["x-robots-tag"]).toBe("noindex");
  expect(await response.text()).toContain('<meta name="robots" content="noindex"');
});

test("unknown pages return a 404", async ({ page }) => {
  const response = await page.goto("/en/nothing-here");
  expect(response?.status()).toBe(404);
  await expect(page.getByRole("heading", { name: "This page doesn't exist" })).toBeVisible();
  expect((await page.goto("/nothing-here"))?.status()).toBe(404);
  await expect(page.getByRole("heading", { name: "This page doesn't exist" })).toBeVisible();
  await page.goto("/hi/nothing-here");
  await expect(page.locator("html")).toHaveAttribute("lang", "hi");
});

test("nothing scrolls sideways on a narrow phone", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 700 });
  for (const path of ["/en", "/hi", "/hi/report#n=Venkatanarasimharajuvaripeta+Subramaniam&d=1999-09-29"]) {
    await page.goto(path);
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(320);
  }
});

test.describe("without JavaScript", () => {
  test.use({ javaScriptEnabled: false });

  test("the meanings can be read, and the calculator says what it needs", async ({ page }) => {
    await page.goto("/en");
    await page.getByText("Seeker", { exact: true }).click();
    await expect(page.getByRole("heading", { name: "The Seeker" })).toBeVisible();
    await expect(page.locator("form noscript p")).toBeVisible();
    await page.goto(REPORT);
    await expect(page.locator("main noscript p")).toBeVisible();
  });
});

test.describe("with reduced motion", () => {
  test.use({ contextOptions: { reducedMotion: "reduce" } });

  test("the profile appears at once", async ({ page }) => {
    await page.goto(REPORT);
    await expect(reveal(page)).toBeHidden({ timeout: 300 });
    await expect(lastStep(page)).toContainText("2");
  });
});
