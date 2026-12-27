import { test, expect } from "@playwright/test";

const URL = "/work/nextstep";

test.describe("NextStep case study — structure", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto(URL);
  });

  test("leads with the project name as the only h1", async ({ page }) => {
    await expect(page.getByRole("heading", { level: 1 })).toHaveText("NextStep");
    await expect(page.getByRole("heading", { level: 1 })).toHaveCount(1);
  });

  test("never skips a heading level", async ({ page }) => {
    const levels = await page.evaluate(() =>
      [...document.querySelectorAll("h1,h2,h3,h4")].map((h) =>
        Number(h.tagName[1]),
      ),
    );
    expect(levels.length).toBeGreaterThan(8);
    for (let i = 1; i < levels.length; i++) {
      expect(levels[i] - levels[i - 1]).toBeLessThanOrEqual(1);
    }
  });

  for (const [width, height] of [[1024, 768], [1440, 900], [1920, 1080]]) {
    test(`states the result and offers the prototype before any scrolling, at ${width} wide`, async ({ page }) => {
      await page.setViewportSize({ width, height });
      const outcome = page.locator("#outcome");
      for (const line of [
        outcome.getByText("1st place", { exact: true }),
        outcome.getByText("BCU Innovation Fest 2025", { exact: true }),
        outcome.getByText("84.5, against a benchmark of 68", { exact: true }),
        outcome.getByRole("link", { name: "Try the prototype" }),
        outcome.getByRole("link", { name: "All work" }),
      ]) {
        await expect(line).toBeInViewport({ ratio: 1 });
      }
    });
  }

  test("says who gave the usability score, beside the score", async ({ page }) => {
    await expect(page.locator("#outcome")).toContainText("Scored by two patients and three clinicians");
  });

  // The site targets UK roles, so US spelling reads as carelessness.
  for (const route of ["/", URL]) {
    test(`uses UK spelling throughout ${route}`, async ({ page }) => {
      await page.goto(route);
      const text = await page.evaluate(() => document.body.innerText);
      // \btoward\b does not match "towards" — the trailing s is a word char.
      const american = [
        /\butiliz/i,
        /\borganiz/i,
        /\brecogniz/i,
        /\banalyz/i,
        /\bsynthesiz/i,
        /\bprioritiz/i,
        /\bspecializ/i,
        /\bcolors?\b/i,
        /\bbehaviors?\b/i,
        /\btoward\b/i,
        /\blabeled\b/i,
        /\bfulfill\b/i,
      ];
      expect(american.filter((re) => re.test(text)).map(String)).toEqual([]);
    });
  }

  test("names the sample skew instead of leaving it to be spotted", async ({
    page,
  }) => {
    await page.goto(URL);
    await expect(page.locator("#testing")).toContainText(
      "Three of the five were clinicians",
    );
    await expect(page.locator("#testing")).toContainText(
      "We never fixed this directly.",
    );
  });

  test("reports SUS as a score, never as a percentage", async ({ page }) => {
    // SUS runs 0–100 but is not a percentage; "84.5%" reads as a factual error.
    await expect(page.locator("body")).not.toContainText("84.5%");
    await expect(page.locator("body")).not.toContainText("68%");
  });
});

test.describe("NextStep case study — framing", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto(URL);
  });

  test("has no section numbers or tiny capital labels", async ({ page }) => {
    const labels = await page.evaluate(() =>
      [...document.querySelectorAll<HTMLElement>("main p, main span, main h2, main h3")]
        .filter((el) => /^\d{2} ·/.test(el.innerText.trim()) || getComputedStyle(el).textTransform === "uppercase")
        .map((el) => el.innerText),
    );
    expect(labels).toEqual([]);
  });

  test("tells the story in its headings", async ({ page }) => {
    await expect(page.locator("main h2")).toHaveText([
      "Paper plans go missing",
      "What do I do today?",
      /One\s*exercise\s*at a time/,
      "Familiar on purpose",
      "Joining takes trust",
      "The plus sign failed twice",
      "Next time, more patients",
      "Next project",
    ]);
  });

  test("says what constrained the project", async ({ page }) => {
    await expect(page.locator("#outcome")).toContainText("University concept, 12 weeks");
    await expect(page.locator("#testing")).toContainText("We couldn’t reach patients yet, so we asked students");
  });

  test("answers each research problem, and admits the one it did not", async ({ page }) => {
    const problems = page.locator("#research h3");
    await expect(problems).toHaveText(["Instructions get lost", "Motivation drops", "Recovery is lonely", "Clinicians lose sight"]);
    await expect(page.locator("#research")).toContainText("Not answered here.");
  });

  test("shows what was tried and changed for each core flow", async ({ page }) => {
    await expect(page.locator("#screens")).toContainText("My wireframe shouted about a 5-day streak");
    await expect(page.locator("#exercises")).toContainText("I considered swiping through cards, like Tinder");
    await expect(page.locator("#community")).toContainText("Hand mobility recovery");
  });

  test("states the community insight once", async ({
    page,
  }) => {
    const hits = await page.evaluate(
      () =>
        (document.body.innerText.match(/needs more trust-building/g) || [])
          .length,
    );
    expect(hits).toBe(1);
  });
});

test.describe("NextStep case study — pictures", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto(URL);
  });

  test("describes every screen and holds its space before it loads", async ({ page }) => {
    const images = await page.locator("main img[src*=nextstep]").evaluateAll((els) =>
      els.map((el) => ({ alt: el.getAttribute("alt") ?? "", height: el.getBoundingClientRect().height })),
    );
    expect(images.length).toBeGreaterThan(12);
    for (const { alt, height } of images) {
      expect(alt.length).toBeGreaterThan(10);
      expect(height, `${alt} has no space held for it`).toBeGreaterThan(20);
    }
  });

  test("serves every screen through the image optimiser, not at source size", async ({ page }) => {
    const images = await page.locator("main img[src*=nextstep]").evaluateAll((els) =>
      (els as HTMLImageElement[]).map((img) => ({
        alt: img.alt,
        // The attribute, not currentSrc: these are lazy, so nothing has been chosen yet.
        optimised: (img.getAttribute("src") ?? "").includes("/_next/image"),
        sizes: img.sizes,
      })),
    );
    for (const img of images) {
      expect(img.optimised, `${img.alt} bypasses the optimiser`).toBe(true);
      // Without `sizes` the browser assumes 100vw and over-fetches.
      expect(img.sizes.length, `${img.alt} has no sizes hint`).toBeGreaterThan(0);
    }
  });

  test("keeps each home screen stage within one screen", async ({ page }) => {
    const heights = await page.locator("#screens figure").evaluateAll((els) => els.map((el) => el.getBoundingClientRect().height));
    expect(heights).toHaveLength(4);
    expect(Math.max(...heights)).toBeLessThan(800);
  });
});

test.describe("NextStep case study — before and after", () => {
  const line = "#testing .compare-line";
  const centre = (box: { x: number; width: number } | null) => box!.x + box!.width / 2;

  test("moves with the arrow keys and shows where the focus is", async ({ page }) => {
    await page.goto(URL);
    const slider = page.getByRole("slider");
    await slider.scrollIntoViewIfNeeded();
    const start = centre(await page.locator(line).boundingBox());
    // Tabbed to, not focused by script, so the browser draws the keyboard focus.
    await page.locator("#testing").evaluate((el) => {
      el.tabIndex = -1;
      el.focus();
    });
    await page.keyboard.press("Tab");
    await expect(slider).toBeFocused();
    await expect(page.locator("#testing .compare-grip")).toHaveCSS("outline-style", "solid");
    await page.keyboard.press("End");
    await expect(slider).toHaveValue("100");
    expect(centre(await page.locator(line).boundingBox())).toBeGreaterThan(start + 100);
  });

  test("follows the pointer when dragged", async ({ page }) => {
    await page.goto(URL);
    const slider = page.getByRole("slider");
    await slider.scrollIntoViewIfNeeded();
    const box = (await slider.boundingBox())!;
    const y = box.y + box.height / 2;
    await page.mouse.move(box.x + box.width / 2, y);
    await page.mouse.down();
    await page.mouse.move(box.x + box.width * 0.25, y, { steps: 5 });
    await page.mouse.up();
    const at = centre(await page.locator(line).boundingBox());
    expect(Math.abs(at - (box.x + box.width * 0.25))).toBeLessThan(6);
  });
});

test.describe("NextStep case study — navigation", () => {
  test("points the nav back at the home document from a sub-route", async ({
    page,
  }) => {
    await page.goto(URL);
    const hrefs = await page
      .getByRole("navigation", { name: "Primary" })
      .getByRole("link")
      .evaluateAll((els) => els.map((e) => e.getAttribute("href")));

    expect(hrefs).toContain("/#work");
    expect(hrefs).not.toContain("#work");
  });

  test("returns to the work index from the back link", async ({ page }) => {
    await page.goto(URL);
    await page.locator("#outcome").getByRole("link", { name: "All work" }).click();
    await expect(page).toHaveURL(/\/#work$/);
    await expect(page.locator("#work")).toBeVisible();
  });

  test("ends by leading on to Cursor", async ({ page }) => {
    await page.goto(URL);
    await page.locator("#next").getByRole("link", { name: "Read case study" }).click();
    await expect(page).toHaveURL(/\/work\/cursor$/);
  });

  test("is reachable from the work index", async ({ page }) => {
    await page.goto("/");
    // No manual scroll — click() auto-scrolls, and scrolling first raced the
    // whileInView reveals and detached the node.
    await page.getByRole("link", { name: /NextStep/ }).first().click();
    await expect(page).toHaveURL(/\/work\/nextstep$/);
    await expect(page.getByRole("heading", { level: 1 })).toHaveText("NextStep");
  });
});

test.describe("NextStep case study — readability", () => {
  test("prints every SUS score as text, so the dots are not the only encoding", async ({ page }) => {
    await page.goto(URL);
    const region = page.locator("#testing");
    await expect(region.getByText("84.5", { exact: true })).toBeVisible();
    await expect(region).toContainText("Their scores were 65, 77.5, 90, 95 and 95.");
  });

  test("holds the reading column to a sane measure", async ({ page }) => {
    await page.setViewportSize({ width: 1920, height: 1080 });
    await page.goto(URL);
    // Characters that fit a line, from the paragraph's own type size.
    const longest = await page.evaluate(() =>
      Math.max(
        ...[...document.querySelectorAll<HTMLElement>("main p, main dd, main #next-time li")].map((p) => {
          const ctx = document.createElement("canvas").getContext("2d")!;
          const { font } = getComputedStyle(p);
          ctx.font = font;
          const text = p.innerText;
          const wide = ctx.measureText(text).width;
          return Math.min(text.length, (p.getBoundingClientRect().width / wide) * text.length);
        }),
      ),
    );
    expect(longest).toBeLessThanOrEqual(80);
  });
});

test.describe("NextStep case study — mobile", () => {
  test("fits 375px without horizontal scroll", async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 812 });
    await page.goto(URL);

    const overflow = await page.evaluate(
      () =>
        document.documentElement.scrollWidth -
        document.documentElement.clientWidth,
    );
    expect(overflow).toBeLessThanOrEqual(0);
  });

  test("keeps the exercise screens clear of their title", async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 812 });
    await page.goto(URL);
    const title = (await page.locator("#exercises h2").boundingBox())!;
    const tops = await page.locator("#exercises img").evaluateAll((els) => els.map((el) => el.getBoundingClientRect().top + window.scrollY));
    expect(Math.min(...tops)).toBeGreaterThan(title.y + title.height);
  });
});
