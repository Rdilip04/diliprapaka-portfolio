import { expect, test, type Page } from "@playwright/test";
import { breakPage, breakSite, loseFiles } from "./break";

const SCREENS = [
  { width: 320, height: 640 },
  { width: 390, height: 844 },
  { width: 1440, height: 900 },
];

const overflow = (page: Page) => page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);

test.describe("A page that does not exist", () => {
  test("says so, with a title of its own and every way back", async ({ page }) => {
    const response = await page.goto("/nowhere");
    expect(response?.status()).toBe(404);
    await expect(page).toHaveTitle(/^Page not found/);
    await expect(page.getByRole("heading", { level: 1 })).toHaveText("Nothing hangs here.");
    const main = page.getByRole("main");
    await expect(main.getByRole("link", { name: "Go to the homepage" })).toHaveAttribute("href", "/");
    for (const slug of ["nextstep", "cursor", "quietly"]) await expect(main.locator(`a[href="/work/${slug}"]`)).toBeVisible();
    await expect(page.getByRole("button", { name: "Copy email" })).toBeVisible();
  });

  for (const size of SCREENS) {
    test(`keeps its words clear of the torn corners at ${size.width} wide`, async ({ page }) => {
      await page.setViewportSize(size);
      await page.goto("/nowhere");
      expect(await overflow(page)).toBeLessThanOrEqual(0);
      const covered = await page.evaluate(async () => {
        const gone = document.querySelector(".gone")!;
        const frame = gone.getBoundingClientRect();
        const image = new Image();
        image.src = getComputedStyle(gone.querySelector(".gone-sheet")!).maskImage.slice(5, -2);
        await image.decode();
        const canvas = new OffscreenCanvas(image.width, image.height);
        const pen = canvas.getContext("2d")!;
        pen.drawImage(image, 0, 0);
        return ["h1", "h1 ~ p", "h1 ~ a"].filter((selector) => {
          const words = document.createRange();
          words.selectNodeContents(document.querySelector(`main ${selector}`)!);
          return [...words.getClientRects()].some((r) => {
            const x = ((r.left - frame.left) / frame.width) * image.width;
            const y = ((r.top - frame.top) / frame.height) * image.height;
            const { data } = pen.getImageData(x, y, (r.width / frame.width) * image.width, (r.height / frame.height) * image.height);
            return data.some((value, i) => i % 4 === 3 && value > 40);
          });
        });
      });
      expect(covered).toEqual([]);
    });
  }

  test("lifts a torn corner under the pointer, unless less motion is asked for", async ({ page }) => {
    const lift = async () => {
      await page.goto("/nowhere");
      const { x, y } = (await page.locator(".gone").boundingBox())!;
      await page.mouse.move(x + 30, y + 30);
      return page.locator(".gone-corner").first().evaluate((el) => getComputedStyle(el).rotate);
    };
    await page.emulateMedia({ reducedMotion: "reduce" });
    expect(await lift()).toBe("none");
    await page.emulateMedia({ reducedMotion: "no-preference" });
    await lift();
    await expect(page.locator(".gone-corner").first()).toHaveCSS("rotate", "1.6deg");
  });
});

test.describe("A page that breaks", () => {
  test("offers another try, the homepage and an email address", async ({ page }) => {
    await breakPage(page);
    await page.goto("/");
    await expect(page.getByRole("heading", { level: 1 })).toHaveText("This one got crumpled.");
    const main = page.getByRole("main");
    await expect(main.getByRole("link", { name: "Go to the homepage" })).toHaveAttribute("href", "/");
    await expect(main.getByRole("link", { name: "dilipuxdesigner04@gmail.com" })).toHaveAttribute("href", "mailto:dilipuxdesigner04@gmail.com");
  });

  test("opens after Try again, once the fault has passed", async ({ page }) => {
    await breakPage(page);
    await page.goto("/");
    const again = page.getByRole("button", { name: "Try again" });
    await again.click();
    await expect(again).toBeEnabled();
    await page.evaluate(() => Object.assign(window, { mended: true }));
    await again.click();
    await expect(page.getByRole("heading", { level: 1 })).toHaveText(/Dilip Rapaka/);
  });

  test("squashes the paper ball while Try again is held", async ({ page }) => {
    await breakPage(page);
    await page.goto("/");
    await page.getByRole("button", { name: "Try again" }).hover();
    await page.mouse.down();
    await expect(page.locator(".crumpled-ball")).toHaveCSS("scale", "1.05 0.93");
  });

  for (const size of SCREENS) {
    test(`fits a screen ${size.width} wide`, async ({ page }) => {
      await page.setViewportSize(size);
      await breakPage(page);
      await page.goto("/");
      await expect(page.getByRole("button", { name: "Try again" })).toBeVisible();
      expect(await overflow(page)).toBeLessThanOrEqual(0);
    });
  }
});

test.describe("A site that cannot start", () => {
  for (const size of SCREENS) {
    test(`still shows its poster and a way through at ${size.width} wide`, async ({ page }) => {
      await page.setViewportSize(size);
      await breakSite(page);
      await page.goto("/");
      const title = page.getByRole("heading", { level: 1 });
      await expect(title).toHaveText(/^The wall\s*came down\.$/);
      expect(await title.evaluate((el) => el.checkVisibility({ opacityProperty: true }))).toBe(true);
      await expect(page).toHaveTitle(/^Something went wrong/);
      await expect(page.getByRole("link", { name: "dilipuxdesigner04@gmail.com" })).toBeVisible();
      expect(await overflow(page)).toBeLessThanOrEqual(0);
    });
  }

  test("loads the page again on Try again", async ({ page }) => {
    await breakSite(page);
    await page.goto("/");
    const reloaded = page.waitForEvent("load");
    await page.getByRole("button", { name: "Try again" }).click();
    await reloaded;
  });
});

test.describe("Short addresses", () => {
  for (const address of ["/cv", "/resume", "/CV", "/cv/"]) {
    test(`${address} opens the CV`, async ({ request }) => {
      const response = await request.get(address);
      expect(response.url()).toMatch(/\/Dilip-Rapaka-CV\.pdf$/);
      expect(response.headers()["content-type"]).toBe("application/pdf");
    });
  }

  for (const section of ["work", "about", "contact"]) {
    test(`/${section} lands on that part of the homepage`, async ({ page }) => {
      await page.goto(`/${section}`);
      await expect(page).toHaveURL(new RegExp(`/#${section}$`));
      const top = () => page.locator(`#${section}`).evaluate((el) => {
        const atEnd = window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 2;
        const { top } = el.getBoundingClientRect();
        return atEnd && top > 0 && top < window.innerHeight / 2 ? 0 : Math.abs(Math.round(top));
      });
      await expect.poll(top).toBeLessThan(120);
    });
  }

  test("leave the case studies where they are", async ({ request }) => {
    for (const slug of ["nextstep", "cursor", "quietly"]) {
      expect(new URL((await request.get(`/work/${slug}`)).url()).pathname).toBe(`/work/${slug}`);
    }
  });
});

test.describe("A visit while the site is being updated", () => {
  const SCRIPTS = /_next\/static\/chunks\/.*\.js/;
  const crumpled = (page: Page) => page.getByRole("heading", { name: "This one got crumpled." });
  /** A file the page cannot start without. */
  const vital = async (page: Page, path: string) => {
    const html = await (await page.request.get(path)).text();
    return `**${html.match(/<script src="(\/_next\/static\/chunks\/[^"]+\.js)"/)![1]}`;
  };

  test("loads the page again by itself, and then it works", async ({ page }) => {
    const files = await loseFiles(page, await vital(page, "/work/cursor"));
    page.once("domcontentloaded", files.back);
    await page.goto("/work/cursor");
    await expect.poll(files.loads).toBe(2);
    await page.getByRole("button", { name: /^Enlarge: / }).first().press("Enter");
    await expect(page.getByRole("dialog")).toBeVisible();
  });

  test("tries only once, so a file that never comes back cannot trap anyone", async ({ page }) => {
    const files = await loseFiles(page, await vital(page, "/work/cursor"));
    await page.goto("/work/cursor");
    await expect.poll(files.loads).toBe(2);
    await page.waitForTimeout(1500);
    expect(files.loads()).toBe(2);
    await expect(page.getByRole("heading", { level: 1 })).toHaveText("Cursor");
  });

  test("keeps the page on screen when the connection has dropped", async ({ page }) => {
    const files = await loseFiles(page, await vital(page, "/work/cursor"));
    await page.route("**/work/cursor", (route) => (route.request().method() === "HEAD" ? route.abort() : route.fallback()));
    await page.goto("/work/cursor");
    await page.waitForTimeout(1500);
    expect(files.loads()).toBe(1);
    await expect(page.getByRole("heading", { level: 1 })).toHaveText("Cursor");
  });

  test("leaves you alone while you read, and opens the next page fresh instead of crumpled", async ({ page }) => {
    await page.goto("/");
    await page.waitForLoadState("networkidle");
    const files = await loseFiles(page, SCRIPTS);
    let missed = 0;
    page.on("response", (response) => (missed += Number(response.status() === 404)));
    const poster = page.locator('#work a[href="/work/cursor"]').first();
    await poster.scrollIntoViewIfNeeded();
    await expect.poll(() => missed).toBeGreaterThan(0);
    await page.waitForTimeout(800);
    expect(files.loads()).toBe(0);

    page.once("domcontentloaded", files.back);
    page.on("request", (request) => request.method() === "HEAD" && files.back());
    await poster.press("Enter");
    await expect(page).toHaveURL(/\/work\/cursor$/);
    await expect(page.getByRole("heading", { level: 1 })).toHaveText("Cursor");
    await expect(crumpled(page)).toHaveCount(0);
    expect(files.loads()).toBe(1);
  });
});
