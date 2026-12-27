import { test, expect, type Page } from "@playwright/test";

const URL = "/work/quietly";

test.describe("Quietly case study — structure and honesty", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto(URL);
  });

  test("names the product as the only h1", async ({ page }) => {
    await expect(page.getByRole("heading", { level: 1 })).toHaveCount(1);
    await expect(page.getByRole("heading", { level: 1 })).toHaveText("Quietly");
  });

  test("tells the story in its headings", async ({ page }) => {
    await expect(page.locator("main h2")).toHaveText([
      "Meet Nori",
      "The next video pays now",
      "Decide at 10:30, not 12:40",
      "I punished late nights",
      "A month, not one night",
      "Pay once, not monthly",
      "Three promises weren’t true",
      "Nobody has used it yet",
      "Next project",
    ]);
  });

  test("never skips a heading level, or uses section numbers or tiny capital labels", async ({ page }) => {
    const levels = await page.locator("h1, h2, h3, h4").evaluateAll((els) => els.map((e) => Number(e.tagName[1])));
    for (let i = 1; i < levels.length; i++) expect(levels[i] - levels[i - 1]).toBeLessThanOrEqual(1);
    const labels = await page.evaluate(() =>
      [...document.querySelectorAll<HTMLElement>("main p, main h2, main h3, main dt")]
        .filter((el) => /^\d{2}( ·|$)/.test(el.innerText.trim()) || getComputedStyle(el).textTransform === "uppercase")
        .map((el) => el.innerText),
    );
    expect(labels).toEqual([]);
  });

  // These lines pre-empt the first questions an interviewer asks. Keep them.
  test("says plainly that nobody has used it, and what the AI did", async ({ page }) => {
    await expect(page.locator("#outcome")).toContainText("Nobody has used it yet, so this is a bet, not a result.");
    await expect(page.locator("#outcome")).toContainText("Claude built the screens from my rules");
    await expect(page.locator("#problem")).toContainText("I haven’t interviewed anyone yet");
    await expect(page.locator("#price")).toContainText("The £9.99 is a placeholder.");
    await expect(page.locator("#promises")).toContainText("What Claude did.");
    await expect(page.locator("#promises")).toContainText("What I decided.");
    await expect(page.locator("#result")).toContainText("There’s no user research behind it");
  });

  test("uses no em or en dashes and UK spelling", async ({ page }) => {
    const text = await page.locator("main").innerText();
    expect(text).not.toMatch(/[–—]/);
    for (const us of ["color", "behavior", "analyz", "organiz", "recogniz", "neighbor"]) {
      expect(text.toLowerCase(), `found "${us}"`).not.toContain(us);
    }
  });

  test("shows each promise struck out beside its true version", async ({ page }) => {
    await expect(page.locator("#promises del")).toHaveCount(3);
    await expect(page.locator("#promises ins")).toHaveCount(3);
  });

  test("opens the Figma file in a new tab, and says it is out of date", async ({ page }) => {
    const external = page.locator('main a[href^="https://"]');
    await expect(external).toHaveCount(1);
    await expect(external).toHaveAttribute("target", "_blank");
    await expect(external).toHaveAttribute("rel", /noopener/);
    await expect(page.locator("#result")).toContainText("The Figma file is behind.");
  });

  test("every picture has alt text and goes through next/image", async ({ page }) => {
    const imgs = page.locator('main img[src*="quietly"]');
    await expect(imgs).toHaveCount(5);
    for (const img of await imgs.all()) {
      expect((await img.getAttribute("alt"))?.trim()).toBeTruthy();
      await expect(img).toHaveAttribute("src", /\/_next\/image/);
      await expect(img).toHaveAttribute("sizes", /.+/);
    }
  });

  test("ends by leading on to NextStep, so the case studies go round", async ({ page }) => {
    await page.locator("#next").getByRole("link", { name: "Read case study" }).click();
    await expect(page).toHaveURL(/\/work\/nextstep$/);
  });
});

test.describe("Quietly case study — interactions", () => {
  test("the film always shows its pause and sound buttons, and the opening jumps to it", async ({ page }) => {
    await page.goto(URL);
    await page.getByRole("link", { name: "Watch the film" }).click();
    await expect(page.locator("#film")).toBeInViewport();
    await expect(page.getByRole("button", { name: /^(play|pause) the film$/i })).toBeVisible();
    await page.getByRole("button", { name: "Sound on" }).click();
    await expect(page.getByRole("button", { name: "Sound off" })).toBeVisible();
    expect(await page.locator("#film video").evaluate((v: HTMLVideoElement) => v.muted)).toBe(false);
  });

  test("under Reduce Motion the film waits for the viewer", async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto(URL);
    await page.locator("#film video").scrollIntoViewIfNeeded();
    await page.waitForTimeout(800);
    expect(await page.locator("#film video").evaluate((v: HTMLVideoElement) => v.paused)).toBe(true);
    await expect(page.getByRole("button", { name: "Play the film" })).toBeVisible();
  });

  test("one press plays the evening from one phone to the next, and it can be stopped", async ({ page }) => {
    await page.goto(URL);
    const evening = page.locator("#evening");
    const started = () => evening.locator("video").evaluateAll((els) => els.map((v) => (v as HTMLVideoElement).currentTime > 0));
    await evening.scrollIntoViewIfNeeded();
    expect(await started()).toEqual([false, false, false]);
    await evening.getByRole("button", { name: "Play the evening" }).press("Enter");
    await expect.poll(started).toEqual([true, false, false]);
    await expect.poll(started, { timeout: 15_000 }).toEqual([true, true, false]);
    await evening.getByRole("button", { name: "Stop" }).click();
    await expect.poll(started).toEqual([false, false, false]);
    await expect(evening.getByRole("button", { name: "Play the evening" })).toBeVisible();
  });

  test("the storm can be wiped away with the keyboard", async ({ page }) => {
    await page.goto(URL);
    const slider = page.getByRole("slider", { name: "Show more of the morning before the change, or after it" });
    await slider.press("ArrowLeft");
    await slider.press("ArrowLeft");
    expect(await page.locator("#storm .compare").evaluate((el) => (el as HTMLElement).style.getPropertyValue("--at"))).toBe("0.95");
  });

  test("the month matches the app: 14 quiet nights, three late and one unknown", async ({ page }) => {
    await page.goto(URL);
    const month = page.locator("#month");
    await expect(month.getByRole("radio", { name: /quiet night$/ })).toHaveCount(14);
    await expect(month.getByRole("radio", { name: /late night$/ })).toHaveCount(3);
    await expect(month.getByRole("radio", { name: /no data$/ })).toHaveCount(1);
  });

  test("a night says what happened, by tap or arrow keys", async ({ page }) => {
    await page.goto(URL);
    const month = page.locator("#month");
    await expect(month).toContainText("Nothing new grew, and nothing was lost.");
    await month.locator("label").filter({ hasText: /^9$/ }).click();
    await expect(month).toContainText("The iPhone didn’t report this night");
    await page.keyboard.press("ArrowRight");
    await expect(month.getByRole("radio", { name: "Friday 10 October, quiet night" })).toBeFocused();
    await expect(month).toContainText("New shoots came up while you slept.");
  });
});

test.describe("Quietly case study — layout", () => {
  for (const [width, height] of [[1024, 768], [1440, 900], [1920, 1080]]) {
    test(`states the finding and offers the film before any scrolling, at ${width} wide`, async ({ page }) => {
      await page.setViewportSize({ width, height });
      await page.goto(URL);
      const outcome = page.locator("#outcome");
      for (const line of [
        outcome.getByText("A late night costs nothing"),
        outcome.getByText("My app punished late nights", { exact: true }),
        outcome.getByRole("link", { name: "Watch the film" }),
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
        ...[...document.querySelectorAll<HTMLElement>("main p, main dd, main dt, main figcaption > span, main #result li")].map((p) => {
          const ctx = document.createElement("canvas").getContext("2d")!;
          ctx.font = getComputedStyle(p).font;
          const text = p.innerText;
          return Math.min(text.length, (p.getBoundingClientRect().width / ctx.measureText(text).width) * text.length);
        }),
      ),
    );
    expect(longest).toBeLessThanOrEqual(80);
  });

  const titleClear = async (page: Page) => {
    const words = (await page.locator("#outcome").getByText("A late night costs nothing").boundingBox())!;
    // Where it is laid out, not where its entrance has got to.
    const top = await page.locator("#outcome .anim-phone").evaluate((el) => {
      (el as HTMLElement).style.animation = "none";
      return el.getBoundingClientRect().top + window.scrollY;
    });
    expect(top).toBeGreaterThan(words.y + words.height * 0.95);
  };

  for (const width of [320, 375]) {
    test(`fits ${width}px without sideways scroll, with moons big enough to tap`, async ({ page }) => {
      await page.setViewportSize({ width, height: 812 });
      await page.goto(URL);
      expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)).toBeLessThanOrEqual(0);
      await titleClear(page);
      const moon = (await page.locator("#month label").first().boundingBox())!;
      expect(moon.height).toBeGreaterThanOrEqual(44);
      expect(moon.width).toBeGreaterThanOrEqual(32);
    });
  }
});
