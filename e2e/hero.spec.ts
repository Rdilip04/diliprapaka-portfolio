import { expect, test } from "@playwright/test";

test("opens on his name and both links, with the ID badge put away", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Hi, I’mDilip Rapaka.");
  await expect(page.getByText("I turn hard problems into products people can actually use.")).toBeVisible();
  await expect(page.getByRole("link", { name: "See my work" })).toBeInViewport();
  await expect(page.getByRole("button", { name: /ID badge/ })).toHaveCount(0);
});

for (const [width, height] of [[390, 844], [768, 1024], [1024, 768], [1280, 720], [1440, 900], [1920, 1080]]) {
  test(`the name stays on two lines, with both links on the first screen at ${width}x${height}`, async ({ page }) => {
    await page.setViewportSize({ width, height });
    await page.goto("/");
    const h1 = page.getByRole("heading", { level: 1 });
    const lines = await h1.evaluate((el) => el.getBoundingClientRect().height / parseFloat(getComputedStyle(el).lineHeight));
    expect(Math.round(lines)).toBe(2);
    for (const name of ["See my work", "Let’s talk"]) {
      await expect(page.locator("main").getByRole("link", { name }).first()).toBeInViewport({ ratio: 1 });
    }
    expect(await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)).toBeLessThanOrEqual(0);
  });
}
