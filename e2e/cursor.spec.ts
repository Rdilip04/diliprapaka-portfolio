import { test, expect } from "@playwright/test";

const URL = "/work/cursor";

test.describe("Cursor case study — structure and honesty", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto(URL);
  });

  test("names the product as the only h1", async ({ page }) => {
    await expect(page.getByRole("heading", { level: 1 })).toHaveCount(1);
    await expect(page.getByRole("heading", { level: 1 })).toHaveText("Cursor");
  });

  test("tells the story in its headings", async ({ page }) => {
    await expect(page.locator("main h2")).toHaveText([
      "Six minutes, seven screens",
      "Fifteen ideas I dropped",
      "Your page comes first",
      "I found twelve breaks",
      "All three misread the wait",
      "So I removed the wait",
      "Not proven yet",
      "Next project",
    ]);
  });

  test("never skips a heading level", async ({ page }) => {
    const levels = await page
      .locator("h1, h2, h3, h4")
      .evaluateAll((els) => els.map((e) => Number(e.tagName[1])));
    for (let i = 1; i < levels.length; i++) {
      expect(levels[i] - levels[i - 1]).toBeLessThanOrEqual(1);
    }
  });

  test("has no section numbers or tiny capital labels", async ({ page }) => {
    const labels = await page.evaluate(() =>
      [...document.querySelectorAll<HTMLElement>("main p, main span, main h2, main h3")]
        .filter((el) => /^\d{2}( ·|$)/.test(el.innerText.trim()) || getComputedStyle(el).textTransform === "uppercase")
        .map((el) => el.innerText),
    );
    expect(labels).toEqual([]);
  });

  // These lines pre-empt the first questions an interviewer asks. Keep them.
  test("says plainly what was not tested and who the testers were", async ({ page }) => {
    const main = page.locator("main");
    await expect(main).toContainText("A concept, not affiliated with Cursor");
    await expect(main).toContainText("Three testers, all designers");
    await expect(main).not.toContainText(/Vishwa|Yogesh|\bBen\b/);
    await expect(main).toContainText("They weren’t quite my user.");
    await expect(main).toContainText("I didn’t retest this version.");
    await expect(page.locator("#outcome")).toContainText("This one hasn’t been tested yet.");
    await expect(page.locator("#problem")).toContainText("I found ten, and only two blamed the setup.");
  });

  test("shows all sixteen ideas, with fifteen struck out", async ({ page }) => {
    await expect(page.locator("#ideas li")).toHaveCount(16);
    await expect(page.locator("#ideas li s")).toHaveCount(15);
    await expect(page.locator("#ideas li b")).toContainText("A quick preview first");
  });

  test("uses no em or en dashes and UK spelling", async ({ page }) => {
    const text = await page.locator("main").innerText();
    expect(text).not.toMatch(/[–—]/);
    for (const us of ["color", "behavior", "analyz", "organiz", "recogniz", "utiliz", "specializ"]) {
      expect(text.toLowerCase(), `found "${us}"`).not.toContain(us);
    }
  });

  test("opens the prototype and the compared tools in a new tab", async ({ page }) => {
    const external = page.locator('main a[href^="https://"]');
    await expect(external).toHaveCount(3);
    for (const l of await external.all()) {
      await expect(l).toHaveAttribute("target", "_blank");
      await expect(l).toHaveAttribute("rel", /noopener/);
    }
  });

  test("every picture has alt text and goes through next/image", async ({ page }) => {
    const imgs = page.locator('main img[src*="cursor"]');
    expect(await imgs.count()).toBe(11);
    for (const img of await imgs.all()) {
      expect((await img.getAttribute("alt"))?.trim()).toBeTruthy();
      await expect(img).toHaveAttribute("src", /\/_next\/image/);
      await expect(img).toHaveAttribute("sizes", /.+/);
    }
  });

  test("ends by leading on to Quietly", async ({ page }) => {
    await page.locator("#next").getByRole("link", { name: "Read case study" }).click();
    await expect(page).toHaveURL(/\/work\/quietly$/);
  });
});

test.describe("Cursor case study — the two fixes", () => {
  const seen = (page: import("@playwright/test").Page) =>
    page.locator("#changed img").evaluateAll((els) =>
      els.filter((el) => getComputedStyle(el).visibility === "visible").map((el) => el.getAttribute("src")!.match(/fix-\w+/)![0]),
    );

  test("only the final version answers when both changes are asked for, by keyboard", async ({ page }) => {
    await page.goto(URL);
    expect(await seen(page)).toEqual(["fix-asked", "fix-asked"]);
    await page.getByRole("button", { name: "Bigger heading, black button" }).focus();
    await page.keyboard.press("Enter");
    expect(await seen(page)).toEqual(["fix-waiting", "fix-changed"]);
    await expect(page.locator("#changed")).toContainText("Nothing has changed yet.");
    await page.getByRole("button", { name: "Start again" }).click();
    expect(await seen(page)).toEqual(["fix-asked", "fix-asked"]);
  });
});

test.describe("Cursor case study — layout", () => {
  for (const route of [URL, "/work/nextstep"]) {
    test(`draws captions above the shadows of their pictures on ${route}`, async ({ page }) => {
      await page.goto(route);
      const under = await page.locator("main .hung ~ figcaption").evaluateAll((els) => els.map((el) => getComputedStyle(el).position));
      expect(under.length).toBeGreaterThan(1);
      expect(new Set(under)).toEqual(new Set(["relative"]));
    });
  }

  for (const [width, height] of [[1024, 768], [1440, 900], [1920, 1080]]) {
    test(`states the finding and offers the prototype before any scrolling, at ${width} wide`, async ({ page }) => {
      await page.setViewportSize({ width, height });
      await page.goto(URL);
      const outcome = page.locator("#outcome");
      for (const line of [
        outcome.getByText("The wait was the problem"),
        outcome.getByText("All three testers misread the wait", { exact: true }),
        outcome.getByRole("link", { name: "Try the prototype" }),
        outcome.getByRole("link", { name: "All work" }),
      ]) {
        await expect(line).toBeInViewport({ ratio: 1 });
      }
    });
  }

  test("holds the reading column to a sane measure", async ({ page }) => {
    await page.setViewportSize({ width: 1920, height: 1080 });
    await page.goto(URL);
    const longest = await page.evaluate(() =>
      Math.max(
        ...[...document.querySelectorAll<HTMLElement>("main p, main dd, main dt, main figcaption, main #result li")].map((p) => {
          const ctx = document.createElement("canvas").getContext("2d")!;
          ctx.font = getComputedStyle(p).font;
          const text = p.innerText;
          return Math.min(text.length, (p.getBoundingClientRect().width / ctx.measureText(text).width) * text.length);
        }),
      ),
    );
    expect(longest).toBeLessThanOrEqual(80);
  });

  for (const width of [320, 375]) {
    test(`fits ${width}px without sideways scroll, with the title clear of the screen`, async ({ page }) => {
      await page.setViewportSize({ width, height: 812 });
      await page.goto(URL);
      expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)).toBeLessThanOrEqual(0);
      const words = (await page.locator("#outcome").getByText("The wait was the problem").boundingBox())!;
      // Where it is laid out, not where its entrance has got to.
      const top = await page.locator("#outcome .anim-phone").evaluate((el) => {
        (el as HTMLElement).style.animation = "none";
        return el.getBoundingClientRect().top + window.scrollY;
      });
      expect(top).toBeGreaterThan(words.y + words.height * 0.95);
    });
  }
});

test.describe("Cursor in Selected work", () => {
  test("opens the case study from the homepage", async ({ page }) => {
    await page.goto("/");
    const row = page.locator('#work a[href="/work/cursor"]');
    await expect(row).toHaveCount(1);
    await row.click();
    // Test browsers draw the paper without a graphics card, which can hold the page up.
    await expect(page).toHaveURL(/\/work\/cursor$/, { timeout: 15_000 });
    await expect(page.getByRole("heading", { level: 1 })).toHaveText("Cursor");
  });
});
