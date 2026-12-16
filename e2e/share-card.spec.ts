import { expect, test } from "@playwright/test";

test("the card API draws both sizes in both languages", async ({ request }) => {
  for (const [path, width, height] of [
    ["story?name=Aarav&number=2", 1080, 1920],
    ["og?name=Aarav&number=9&theme=rose", 1200, 630],
    ["story?name=श्रेया&number=7&theme=teal&lang=hi", 1080, 1920],
  ] as const) {
    const response = await request.get(`/api/og/${path}`);
    expect(response.status(), path).toBe(200);
    expect(response.headers()["content-type"]).toBe("image/png");
    const png = await response.body();
    // A PNG keeps its width and height at bytes 16 and 20.
    expect([png.readUInt32BE(16), png.readUInt32BE(20)], path).toEqual([width, height]);
  }
});

test("the card API turns down bad addresses", async ({ request }) => {
  expect((await request.get("/api/og/banana?name=A&number=1")).status()).toBe(404);
  expect((await request.get("/api/og/story?name=Aarav&number=11")).status()).toBe(400);
  expect((await request.get("/api/og/story?number=2")).status()).toBe(400);
});
