import { afterEach, expect, test, vi } from "vitest";

const load = async (siteUrl?: string) => {
  vi.resetModules();
  vi.stubEnv("SITE_URL", siteUrl);
  return import("./site");
};

afterEach(() => vi.unstubAllEnvs());

test("uses the live address unless SITE_URL is set", async () => {
  expect((await load()).absoluteUrl("/en")).toBe("https://anksutra.mimanshaswarup.workers.dev/en");
  expect((await load("https://example.in/")).absoluteUrl("/en")).toBe("https://example.in/en");
});

test("lists every language and a default", async () => {
  expect((await load("https://example.in")).languageAlternates("/x")).toEqual({
    "en-IN": "https://example.in/en/x",
    "hi-IN": "https://example.in/hi/x",
    "x-default": "https://example.in/en/x",
  });
});
