import { test, expect, type Page } from "@playwright/test";

const opened = (page: Page) => page.getByRole("dialog", { name: "Enlarged picture" });
const picture = (page: Page, name: RegExp) => page.getByRole("button", { name });
const EXERCISE = /^Enlarge: One exercise on its own/;

test.describe("Enlarging a picture in a case study", () => {
  for (const [project, count] of [["nextstep", 12], ["cursor", 6], ["quietly", 2]] as const) {
    test(`opens every picture on ${project}, bigger and sharp enough to read`, async ({ page }) => {
      await page.setViewportSize({ width: 390, height: 844 });
      await page.emulateMedia({ reducedMotion: "reduce" });
      await page.goto(`/work/${project}`);
      const pictures = picture(page, /^Enlarge: /);
      await expect(pictures).toHaveCount(count);
      for (const small of await pictures.all()) {
        const before = await small.evaluate((el) => el.getBoundingClientRect().width);
        // The keyboard, as some of them lie partly under another.
        await small.press("Enter");
        const large = opened(page).getByRole("img");
        await expect(small).toHaveAccessibleName(`Enlarge: ${await large.getAttribute("alt")}`);
        await expect.poll(() => large.evaluate((el: HTMLImageElement) => el.complete && el.naturalWidth > 0)).toBe(true);
        expect((await large.boundingBox())!.width).toBeGreaterThan(before * 1.7);
        await page.keyboard.press("Escape");
        await expect(opened(page)).toHaveCount(0);
        await expect(small).toBeFocused();
      }
    });
  }

  for (const [width, height] of [[320, 568], [390, 844], [844, 390], [1440, 900]]) {
    test(`fits a whole app screen at ${width} by ${height}, clear of the Close button`, async ({ page }) => {
      await page.setViewportSize({ width, height });
      await page.emulateMedia({ reducedMotion: "reduce" });
      await page.goto("/work/nextstep");
      await picture(page, EXERCISE).press("Enter");
      const spill = await opened(page).evaluate((el) => [el.scrollWidth - el.clientWidth, el.scrollHeight - el.clientHeight]);
      expect(spill).toEqual([0, 0]);
      const close = (await opened(page).getByRole("button", { name: "Close" }).boundingBox())!;
      expect((await opened(page).getByRole("img").boundingBox())!.y).toBeGreaterThanOrEqual(close.y + close.height);
    });
  }

  test("opens a wide picture wider than a phone, and lets you scroll to all of it", async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto("/work/cursor");
    await picture(page, /prompt box with a Figma frame/).click();
    const large = opened(page).getByRole("img");
    expect((await large.boundingBox())!.x).toBeGreaterThanOrEqual(0);
    await opened(page).evaluate((el) => el.scrollTo({ left: el.scrollWidth, behavior: "instant" }));
    const { x, width } = (await large.boundingBox())!;
    expect(width).toBeGreaterThan(390);
    expect(x + width).toBeLessThanOrEqual(390);
  });

  test("closes from the button or a press beside the picture, without making you wait for the animation", async ({ page }) => {
    await page.goto("/work/nextstep");
    await picture(page, EXERCISE).click();
    await expect(opened(page)).toBeVisible();
    // The first press ends the animation if it is still going, the next one closes the picture.
    await page.mouse.click(6, 450);
    await page.mouse.click(6, 450);
    await expect(opened(page)).toHaveCount(0);
    await picture(page, EXERCISE).click();
    await opened(page).getByRole("button", { name: "Close" }).click();
    await expect(opened(page)).toHaveCount(0);
    await expect(page.locator("html")).not.toHaveCSS("overflow-y", "hidden");
  });

  for (const [path, things] of [["/", "#approach .scrap"], ["/work/nextstep", "[data-tag=Enlarge]"]] as const) {
    test(`still grows each one on ${path} after you open the next before the last has shrunk back`, async ({ page }) => {
      const errors: string[] = [];
      page.on("pageerror", (error) => errors.push(error.message));
      await page.addInitScript(() => {
        const start = document.startViewTransition.bind(document);
        document.startViewTransition = (change) => {
          const transition = start(change);
          document.documentElement.dataset.grew = "waiting";
          transition.ready.then(
            () => (document.documentElement.dataset.grew = "yes"),
            () => (document.documentElement.dataset.grew = "no"),
          );
          return transition;
        };
      });
      await page.goto(path);
      const thing = page.locator(things);
      const settle = () => page.evaluate(() => Promise.all(document.getAnimations().filter((a) => (a.effect as KeyframeEffect).pseudoElement?.includes("view-transition")).map((a) => a.finished.catch(() => null))));
      await thing.nth(0).press("Enter");
      await expect(page.locator("dialog[open]")).toHaveCount(1);
      await settle();
      await page.keyboard.press("Escape");
      await expect(page.locator("dialog[open]")).toHaveCount(0);
      await thing.nth(1).press("Enter");
      await expect(page.locator("dialog[open]")).toHaveCount(1);
      await settle();
      await page.keyboard.press("Escape");
      await expect(page.locator("dialog[open]")).toHaveCount(0);
      await settle();
      await thing.nth(2).press("Enter");
      await expect(page.locator("html")).toHaveAttribute("data-grew", "yes");
      expect(errors).toEqual([]);
    });
  }

  test("shows a plus on touch screens, where nothing else says a picture opens", async ({ page, browser }) => {
    const plus = "[data-tag=Enlarge] > [aria-hidden]";
    await page.goto("/work/quietly");
    await expect(page.locator(plus).first()).toBeHidden();
    const phone = await browser.newContext({ hasTouch: true, isMobile: true, viewport: { width: 390, height: 844 } });
    const touch = await phone.newPage();
    await touch.goto(page.url());
    await expect(touch.locator(plus).first()).toBeVisible();
    await touch.locator("[data-tag=Enlarge]").first().tap();
    await expect(opened(touch)).toBeVisible();
    await phone.close();
  });
});
