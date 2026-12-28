import { expect, test, type Locator, type Page } from "@playwright/test";
import { DAY, lightAt } from "../components/wall/palette";

test.describe("The light on the wall", () => {
  test("gives each named hour its own light and blends between them", () => {
    expect(lightAt(DAY, 0)).toEqual(DAY[0]);
    expect(lightAt(DAY, 99)).toEqual(DAY[DAY.length - 1]);
    const between = lightAt(DAY, 0.5);
    expect(between.shade[0]).toBeCloseTo((DAY[0].shade[0] + DAY[1].shade[0]) / 2);
  });
});

test.describe("Poster lettering", () => {
  test("sets the painted headings in the poster font and keeps reading text in the sans", async ({ page }) => {
    await page.goto("/");
    const poster = await page.locator("h1").evaluate(async (h1) => {
      await document.fonts.ready;
      const family = getComputedStyle(h1).fontFamily.split(",")[0];
      return { family, loaded: [...document.fonts].some((face) => face.family === family.replace(/["']/g, "") && face.status === "loaded") };
    });
    expect(poster).toEqual({ family: expect.stringMatching(/poster/i), loaded: true });
    await expect(page.locator("body")).toHaveCSS("font-family", /Instrument Sans/);
  });
});

test.describe("Light switch", () => {
  test("turns night on and off, and always starts in daylight", async ({ page }) => {
    await page.goto("/");
    const light = page.getByRole("switch");
    await expect(light).toHaveAttribute("aria-checked", "false");
    await light.click();
    await expect(page.locator("html")).toHaveClass(/dark/);
    await expect(page.locator("h1")).toHaveCSS("color", "rgb(246, 227, 191)");
    await expect(page.getByRole("switch", { name: "Switch to light theme" })).toHaveAttribute("aria-checked", "true");
    await page.reload();
    await expect(page.locator("html")).not.toHaveClass(/dark/);
  });
});

test.describe("Selected work", () => {
  const sheet = (page: Page, slug: string) => page.locator(`#work a[href="/work/${slug}"] .pasted`);
  /** Scrolls until this share of the sheet shows at the bottom of the screen. */
  const show = (page: Page, slug: string, share: number) =>
    sheet(page, slug).evaluate((el, share) => {
      const { top, height } = el.getBoundingClientRect();
      window.scrollBy({ top: top + height * share - window.innerHeight, behavior: "instant" });
    }, share);
  /** Stops with the sheet just out of sight below, and waits for its ball. */
  const approach = async (page: Page, slug: string) => {
    await page.goto("/");
    await show(page, slug, -0.05);
    await expect(sheet(page, slug)).toBeHidden({ timeout: 15_000 });
  };

  for (const [title, slug] of [["NextStep", "nextstep"], ["Cursor", "cursor"], ["Quietly", "quietly"]]) {
    test(`unfolds ${title} from a ball of paper when you reach it, then opens it from its poster`, async ({ page }) => {
      await approach(page, slug);
      await show(page, slug, 0.2);
      await page.waitForTimeout(400);
      await expect(sheet(page, slug), "stays a ball until enough of it shows").toBeHidden();
      await show(page, slug, 1.1);
      await expect(sheet(page, slug)).toBeVisible({ timeout: 15_000 });
      await expect(page.getByRole("button", { name: `Unfold ${title}` })).toHaveCount(0);
      await expect(sheet(page, slug).locator("p"), "the paper says something the text beside it does not").not.toContainText(title);
      await sheet(page, slug).click();
      await expect(page).toHaveURL(new RegExp(`/work/${slug}$`));
    });
  }

  test("a double click on a ball only unfolds it", async ({ page }) => {
    await approach(page, "cursor");
    await show(page, "cursor", 0.38);
    const box = (await page.getByRole("button", { name: "Unfold Cursor" }).boundingBox())!;
    await page.mouse.dblclick(box.x + box.width / 2, box.y + box.height * 0.2);
    await expect(sheet(page, "cursor")).toBeVisible({ timeout: 15_000 });
    await expect(page).toHaveURL(/\/$/);
  });

  test("never crumples a poster you can already see", async ({ page }) => {
    await page.goto("/");
    await show(page, "quietly", 1.1);
    const states = await page.locator("#work li").last().evaluate(async (li) => {
      const seen = new Set<string>();
      for (const end = Date.now() + 3000; Date.now() < end; await new Promise((r) => setTimeout(r, 50))) seen.add(li.dataset.paper!);
      return [...seen];
    });
    expect(states).toEqual(["flat"]);
  });

  test("plays NextStep from pencil sketch to final design once it is unfolded", async ({ page }) => {
    await approach(page, "nextstep");
    await show(page, "nextstep", 1.1);
    await expect(page.getByAltText(/NextStep home screen/).locator("..")).toHaveCSS("clip-path", /inset\(0(px)? 0(px)? 0(%|px)?( 0(px)?)?\)/, { timeout: 20_000 });
  });

  test("draws the paper and the wall away from the page, so neither can hold it up", async ({ page }) => {
    await page.goto("/");
    await expect.poll(() => page.workers().length).toBe(2);
    const taken = await page.evaluate(() => {
      const context = (el: HTMLCanvasElement) => {
        try {
          return el.getContext("webgl") ? "on the page" : "none";
        } catch {
          return "in a worker";
        }
      };
      return [...document.querySelectorAll<HTMLCanvasElement>("[data-wall] canvas, [data-paper='ball'] canvas")].map(context);
    });
    expect(taken.length).toBeGreaterThan(0);
    expect(new Set(taken)).toEqual(new Set(["in a worker"]));
  });

  test("does not download the paper of a section until you are close to it", async ({ page }) => {
    const asked: string[] = [];
    page.on("request", (r) => asked.push(new URL(r.url()).pathname));
    await page.goto("/");
    await expect.poll(() => asked).toContain("/wall/nextstep-worn.webp");
    await page.waitForLoadState("networkidle");
    expect(asked).not.toContain("/wall/quietly-worn.webp");
    expect(asked).not.toContain("/footer/wheel.webp");
    await show(page, "quietly", 1.1);
    await expect.poll(() => asked).toContain("/wall/quietly-worn.webp");
    await page.locator("#contact").scrollIntoViewIfNeeded();
    await expect.poll(() => asked).toContain("/footer/wheel.webp");
    await expect(page.locator(".far")).toHaveCount(0);
  });

  test("lets you read about a project and open it without unfolding anything", async ({ page }) => {
    await page.goto("/");
    await page.locator("#work").getByRole("heading", { name: "Cursor" }).click();
    // Test browsers draw the paper without a graphics card, which can hold the page up.
    await expect(page).toHaveURL(/\/work\/cursor$/, { timeout: 15_000 });
  });

  test("leads with the name, then what it is, then the result in marker", async ({ page }) => {
    await page.goto("/");
    const results = [/^1st\splace, BCU Innovation Fest\s2025$/, /^All three testers misread the wait, so I redesigned around\sit$/, /^It punished late nights, so I redesigned it to take nothing\saway$/];
    const poster = await page.locator("#work h2").evaluate((el) => getComputedStyle(el).fontFamily);
    for (const [i, result] of results.entries()) {
      const row = page.locator("#work li").nth(i);
      const look = (part: Locator) => part.evaluate((el) => ({ family: getComputedStyle(el).fontFamily, size: parseFloat(getComputedStyle(el).fontSize), weight: Number(getComputedStyle(el).fontWeight) }));
      const [name, what, came, rest] = await Promise.all([row.getByRole("heading"), row.locator("h3 + p"), row.locator(".marker"), row.locator(".marked + p")].map(look));
      await expect(row.locator(".marker")).toHaveText(result);
      expect(name.family).not.toBe(poster);
      expect(name.size).toBeGreaterThan(what.size * 2);
      expect(what.size).toBeGreaterThan(came.size);
      expect(came.weight).toBeGreaterThan(what.weight);
      expect(came.size).toBeGreaterThan(rest.size);
    }
  });

  test("goes over the result in marker as you reach it, and has it done by reading height", async ({ page }) => {
    await page.goto("/");
    const drawn = (at: number) =>
      page.locator("#work .marker").first().evaluate(async (el, at) => {
        window.scrollBy({ top: el.getBoundingClientRect().top - window.innerHeight * at, behavior: "instant" });
        await new Promise((r) => setTimeout(r, 200));
        return parseFloat(getComputedStyle(el).backgroundSize);
      }, at);
    expect(await drawn(0.97)).toBeLessThan(20);
    expect(await drawn(0.7)).toBe(100);
    await page.emulateMedia({ reducedMotion: "reduce" });
    expect(await drawn(0.97)).toBe(100);
  });

  test("shows flat posters when the paper cannot load", async ({ page }) => {
    await page.route("**/crumple.bin", (route) => route.abort());
    await page.goto("/");
    const poster = page.locator('#work a[href="/work/nextstep"]');
    await poster.scrollIntoViewIfNeeded();
    await page.waitForTimeout(1500);
    await expect(poster.locator(".pasted")).toBeVisible();
    await expect(page.getByRole("button", { name: /^Unfold/ })).toHaveCount(0);
  });

  for (const width of [390, 768, 1024, 1440, 1920]) {
    test(`lists the projects one under another, in one straight column, at ${width} wide`, async ({ page }) => {
      await page.setViewportSize({ width, height: 900 });
      await page.goto("/");
      const rows = await page.locator("#work li").evaluateAll((items) =>
        items.map((item) => {
          const box = (selector: string) => {
            const { left, right, top, bottom } = item.querySelector(selector)!.getBoundingClientRect();
            return { left: Math.round(left), right: Math.round(right), top: Math.round(top), bottom: Math.round(bottom) };
          };
          return { sheet: box(".pasted"), name: box("h3"), read: parseFloat(getComputedStyle(item.querySelector("h3 + p")!).fontSize) };
        }),
      );
      expect(rows).toHaveLength(3);
      rows.forEach(({ sheet, name, read }, i) => {
        expect([sheet.left, sheet.right, name.left]).toEqual([rows[0].sheet.left, rows[0].sheet.right, rows[0].name.left]);
        if (i > 0) expect(sheet.top).toBeGreaterThan(rows[i - 1].sheet.bottom);
        if (width >= 1024) expect(name.left).toBeGreaterThan(sheet.right);
        else expect(name.top).toBeGreaterThanOrEqual(sheet.bottom);
        expect(read).toBeGreaterThanOrEqual(20);
      });
    });
  }

  for (const width of [390, 768, 1440]) {
    test(`keeps the heading on one line inside the page at ${width} wide`, async ({ page }) => {
      await page.setViewportSize({ width, height: 900 });
      await page.goto("/");
      const right = await page.getByRole("heading", { name: "Selected work" }).evaluate((el) => {
        const range = document.createRange();
        range.selectNodeContents(el);
        return range.getBoundingClientRect().right;
      });
      expect(right).toBeLessThanOrEqual(width);
    });
  }

  test("unfolds and opens a poster from the keyboard, and shows it has focus", async ({ page }) => {
    await approach(page, "cursor");
    const poster = page.locator('#work a[href="/work/cursor"]');
    await poster.focus();
    await page.keyboard.press("Tab");
    await page.keyboard.press("Shift+Tab");
    await expect(poster).toBeFocused();
    await expect(sheet(page, "cursor")).toBeVisible({ timeout: 15_000 });
    await expect(sheet(page, "cursor")).toHaveCSS("outline-style", "solid");
    await page.keyboard.press("Enter");
    await expect(page).toHaveURL(/\/work\/cursor$/);
  });

  test("does not say NextStep was made for the NHS, because it was a university project", async ({ page }) => {
    await page.goto("/");
    await expect(page.locator("#work")).not.toContainText("NHS");
  });

  test("shows flat posters and finished screens when motion is reduced", async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto("/");
    await page.locator('#work a[href="/work/nextstep"]').scrollIntoViewIfNeeded();
    await expect(page.locator('#work a[href="/work/nextstep"] .pasted')).toBeVisible();
    await expect(page.getByRole("button", { name: /^Unfold/ })).toHaveCount(0);
    const final = page.getByAltText(/NextStep home screen/);
    await expect(final.locator("..")).toHaveCSS("clip-path", /inset\(0(px)? 0(px)? 0(%|px)?( 0(px)?)?\)/);
    await expect.poll(() => page.locator("#work video").evaluate((v: HTMLVideoElement) => v.paused)).toBe(true);
  });
});

test.describe("How I work", () => {
  test("says what the 84.5 is", async ({ page }) => {
    await page.goto("/");
    await expect(page.getByRole("button", { name: /84\.5 usability score/ })).toBeVisible();
  });

  const scrap = (page: Page, word: string) => page.getByRole("button", { name: `Open the story behind “${word}”` });
  const story = (page: Page) => page.locator("dialog[open]");

  test("reads as one sentence, with a scrap for each step", async ({ page }) => {
    await page.goto("/");
    const painted = await page.locator("#approach > p .painted").allTextContents();
    expect(painted.join(" ")).toBe("I ask people first, draw it in stages, build it for real, then test it.");
    await expect(page.locator("#approach .scrap")).toHaveCount(4);
  });

  for (const [word, says, href] of [
    ["ask", "survey for patients", "/work/nextstep#research"],
    ["draw", "pen sketch", "/work/nextstep#screens"],
    ["build", "Claude Code", null],
    ["test", "small sample", "/work/nextstep#testing"],
  ] as const) {
    test(`opens the story behind “${word}” and closes it again`, async ({ page }) => {
      await page.goto("/");
      await scrap(page, word).click();
      await expect(page.getByRole("dialog", { name: new RegExp(word, "i") })).toContainText(says);
      await expect(story(page)).toHaveCount(1);
      if (href) await expect(story(page).getByRole("link")).toHaveAttribute("href", href);
      await story(page).getByRole("button", { name: "Close" }).click();
      await expect(story(page)).toHaveCount(0);
    });
  }

  test("works from the keyboard, and Escape gives the focus back to the scrap", async ({ page }) => {
    await page.goto("/");
    await scrap(page, "draw").press("Enter");
    await expect(story(page).getByRole("button", { name: "Close" })).toBeFocused();
    await page.keyboard.press("Escape");
    await expect(story(page)).toHaveCount(0);
    await expect(scrap(page, "draw")).toBeFocused();
  });

  test("closes when you click beside the sheet, and never makes you wait for the animation", async ({ page }) => {
    await page.goto("/");
    await scrap(page, "test").click();
    await expect(story(page)).toHaveCount(1);
    // The first press ends the animation if it is still going, the next one closes the sheet.
    await page.mouse.click(6, 450);
    await page.mouse.click(6, 450);
    await expect(story(page)).toHaveCount(0);
  });

  test("takes you from a story to the case study, and the page still scrolls", async ({ page }) => {
    await page.goto("/");
    await scrap(page, "test").click();
    await story(page).getByRole("link", { name: "Read the results" }).click();
    await expect(page).toHaveURL(/\/work\/nextstep#testing$/);
    await expect(page.locator("html")).not.toHaveCSS("overflow-y", "hidden");
    await expect(page.locator("#testing")).toBeInViewport();
  });

  test("opens at once when motion is reduced", async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto("/");
    await scrap(page, "ask").click();
    await expect(story(page)).toBeVisible();
    await page.keyboard.press("Escape");
    await expect(story(page)).toHaveCount(0);
  });

  for (const [width, height] of [[320, 568], [390, 844], [844, 390], [768, 1024], [1440, 900], [1906, 912]]) {
    test(`fits every sheet and all its text at ${width} by ${height}`, async ({ page }) => {
      await page.setViewportSize({ width, height });
      await page.emulateMedia({ reducedMotion: "reduce" });
      await page.goto("/");
      for (const word of ["ask", "draw", "build", "test"]) {
        await scrap(page, word).click();
        const spill = await story(page).evaluate((dialog) => {
          const sheet = dialog.querySelector("[data-sheet]")!.getBoundingClientRect();
          const inside = [...dialog.querySelectorAll("h3, p, a, pre, blockquote, figcaption, img")].filter((el) => {
            const box = el.getBoundingClientRect();
            return box.left < sheet.left || box.right > sheet.right || box.top < sheet.top || box.bottom > sheet.bottom;
          });
          return { sideways: dialog.scrollWidth - dialog.clientWidth, down: dialog.scrollHeight - dialog.clientHeight, outside: inside.map((el) => el.textContent) };
        });
        expect(spill).toMatchObject({ sideways: 0, outside: [] });
        // Only the smallest screens have to scroll a sheet to read it all.
        if (height > 600) expect(spill.down).toBe(0);
        await page.keyboard.press("Escape");
        await expect(story(page)).toHaveCount(0);
      }
    });
  }

  test("can still be read without JavaScript", async ({ browser }) => {
    const context = await browser.newContext({ javaScriptEnabled: false });
    const page = await context.newPage();
    await page.goto("/");
    await expect(page.locator("#approach").getByText("a survey for patients")).toBeVisible();
    await context.close();
  });
});

test.describe("About", () => {
  const years = [
    ["2023", "BSc Multimedia & Animation", /blue dots/],
    ["2024", "UI/UX Designer", /black dots/],
    ["2025", "1st place, Innovation Fest", /beige suit/],
    ["2026", "MSc User Experience Design, Merit", /graduation cap and gown/],
  ] as const;
  const about = (page: Page) => page.locator("#about");
  const button = (page: Page, year: string) => about(page).getByRole("button", { name: new RegExp(`^${year}`) });

  test("goes through the years once and stops on the newest", async ({ page }) => {
    await page.goto("/");
    await about(page).getByRole("group", { name: "Pick a year" }).scrollIntoViewIfNeeded();
    await expect(button(page, "2026"), "the older years are up").toHaveAttribute("aria-pressed", "false");
    await expect(button(page, "2026")).toHaveAttribute("aria-pressed", "true");
    await page.waitForTimeout(1000);
    await expect(button(page, "2026")).toHaveAttribute("aria-pressed", "true");
  });

  test("a click takes over from the opening run", async ({ page }) => {
    await page.goto("/");
    await button(page, "2025").scrollIntoViewIfNeeded();
    await expect(button(page, "2026"), "the older years are up").toHaveAttribute("aria-pressed", "false");
    await button(page, "2025").click();
    await page.waitForTimeout(2500);
    await expect(button(page, "2025")).toHaveAttribute("aria-pressed", "true");
  });

  test("gives every year its own poster, picture and milestone, from the keyboard too", async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto("/");
    await expect(about(page).getByRole("img")).toHaveCount(1);
    await expect(about(page).getByAltText(/graduation cap and gown/), "reduced motion opens on the newest year").toBeVisible();
    for (const [year, what, picture] of years) {
      await button(page, year).focus();
      await page.keyboard.press("Enter");
      await expect(button(page, year)).toHaveAttribute("aria-pressed", "true");
      await expect(about(page).getByRole("img"), "only the top picture shows").toHaveCount(1);
      await expect(about(page).getByAltText(picture)).toBeVisible();
      await expect(about(page).locator("[data-top] .year-label")).toContainText(what);
      await expect.poll(() => about(page).getByAltText(picture).evaluate((img: HTMLImageElement) => img.naturalWidth)).toBeGreaterThan(0);
    }
  });

  for (const [width, height] of [[320, 720], [390, 844], [768, 1024], [844, 390], [1024, 768], [1440, 900], [1906, 912]]) {
    test(`keeps every label on the page and off the years at ${width} by ${height}`, async ({ page }) => {
      await page.setViewportSize({ width, height });
      await page.emulateMedia({ reducedMotion: "reduce" });
      await page.goto("/");
      for (const [year] of years) {
        await button(page, year).click();
        const label = (await about(page).locator("[data-top] .year-label").boundingBox())!;
        expect(label.x).toBeGreaterThanOrEqual(0);
        expect(label.x + label.width).toBeLessThanOrEqual(width);
        expect(label.y + label.height, "clear of the year buttons").toBeLessThanOrEqual((await button(page, year).boundingBox())!.y);
      }
    });
  }

  test("prints his own photo into every poster", async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto("/");
    for (const [year, file] of [["2023", "tree"], ["2024", "clouds"], ["2025", "wheel"], ["2026", "tower"]]) {
      await button(page, year).click();
      const photo = about(page).locator(`[data-top] img[src*="${file}"]`);
      await expect.poll(() => photo.evaluate((img: HTMLImageElement) => img.naturalWidth)).toBeGreaterThan(0);
    }
  });

  test("turns the wheel while 2025 is up, for under five seconds, and stops it when another year covers it", async ({ page }) => {
    await page.goto("/");
    const film = about(page).locator("video");
    const stopped = () => film.evaluate((v: HTMLVideoElement) => v.paused);
    await button(page, "2025").click();
    await expect.poll(() => film.evaluate((v: HTMLVideoElement) => v.currentTime)).toBeGreaterThan(0.3);
    expect(await film.evaluate((v: HTMLVideoElement) => [v.duration < 5, v.loop, v.muted])).toEqual([true, false, true]);
    await button(page, "2023").click();
    await expect.poll(stopped).toBe(true);
  });

  test("never loads the film with reduced motion", async ({ page }) => {
    const films: string[] = [];
    page.on("request", (request) => request.url().includes("wheel-ride.mp4") && films.push(request.url()));
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto("/");
    await button(page, "2025").click();
    await expect(about(page).getByAltText(/beige suit/)).toBeVisible();
    await page.waitForTimeout(800);
    expect(films).toEqual([]);
  });

  test("writes all four years out without JavaScript", async ({ browser }) => {
    const page = await (await browser.newContext({ javaScriptEnabled: false })).newPage();
    await page.goto("/");
    for (const [year, what] of years) {
      const written = button(page, year).getByText(what);
      await expect(written).toBeVisible();
      expect((await written.boundingBox())!.width).toBeGreaterThan(150);
    }
  });
});

test.describe("Nav island", () => {
  const island = (page: Page) => page.getByRole("navigation", { name: "Primary" });
  const down = (page: Page) => page.evaluate(() => window.scrollTo(0, 1200));

  for (const width of [390, 1440]) {
    test(`sits top right, open at the top and small once you scroll, at ${width} wide`, async ({ page }) => {
      await page.setViewportSize({ width, height: 844 });
      await page.goto("/");
      await expect(island(page)).toHaveAttribute("data-island", "links");
      const edges = async () => (await island(page).boundingBox())!;
      const open = await edges();
      expect(open.x).toBeGreaterThanOrEqual(0);
      expect(open.y).toBeLessThan(24);
      expect(width - open.x - open.width).toBeLessThan(32);
      await down(page);
      await expect(island(page)).toHaveAttribute("data-island", "here");
      await expect.poll(async () => (await edges()).width).toBeLessThan(open.width * 0.6);
      const small = await edges();
      expect(width - small.x - small.width).toBeLessThan(32);
    });
  }

  test("stays put on a laptop, where there is room for it", async ({ page }) => {
    await page.goto("/");
    await down(page);
    await expect(island(page)).toHaveAttribute("data-island", "here");
    await page.waitForTimeout(500);
    await expect(island(page)).toBeInViewport({ ratio: 0.9 });
  });

  test("opens under the mouse and closes when it leaves", async ({ page }) => {
    await page.goto("/");
    await down(page);
    await expect(island(page)).toHaveAttribute("data-island", "here");
    await island(page).hover();
    await expect(island(page).getByRole("link", { name: "Contact" })).toBeVisible();
    await page.mouse.move(200, 500);
    await expect(island(page)).toHaveAttribute("data-island", "here");
  });

  test("opens from the keyboard onto its first link, and Escape gives the focus back", async ({ page }) => {
    await page.goto("/");
    await down(page);
    const menu = island(page).getByRole("button", { name: /^Open menu/ });
    await menu.press("Enter");
    await expect(island(page).getByRole("link", { name: "DUX" })).toBeFocused();
    await page.keyboard.press("Escape");
    await expect(menu).toBeFocused();
  });

  test("names the case study you are reading", async ({ page }) => {
    await page.goto("/work/nextstep");
    await down(page);
    await expect(island(page).getByRole("button", { name: "Open menu. You are reading NextStep" })).toBeVisible();
  });
});

test.describe("The glass menu", () => {
  for (const theme of ["light", "dark"]) {
    test(`keeps its words readable whatever passes behind it, in the ${theme} theme`, async ({ page }) => {
      await page.goto("/");
      const nav = page.getByRole("navigation", { name: "Primary" });
      if (theme === "dark") await nav.getByRole("switch").click();
      const worst = await nav.evaluate((el) => {
        const read = (colour: string) => {
          const pen = document.createElement("canvas").getContext("2d", { willReadFrequently: true })!;
          return (behind: string) => {
            pen.fillStyle = behind;
            pen.fillRect(0, 0, 1, 1);
            pen.fillStyle = colour;
            pen.fillRect(0, 0, 1, 1);
            const [r, g, b] = [...pen.getImageData(0, 0, 1, 1).data].map((v) => (v / 255 <= 0.04045 ? v / 255 / 12.92 : ((v / 255 + 0.055) / 1.055) ** 2.4));
            return 0.2126 * r + 0.7152 * g + 0.0722 * b;
          };
        };
        const [glass, words] = [read(getComputedStyle(el).backgroundColor), read(getComputedStyle(el).color)("#000")];
        return Math.min(...["#000", "#fff"].map((behind) => {
          const [lo, hi] = [glass(behind), words].sort((a, b) => a - b);
          return (hi + 0.05) / (lo + 0.05);
        }));
      });
      expect(worst).toBeGreaterThanOrEqual(4.5);
      await expect(nav).toHaveCSS("backdrop-filter", /blur/);
    });
  }
});

test.describe("The logo", () => {
  const lights = (page: Page) =>
    page.locator("nav [data-light]").evaluateAll((panes) => panes.filter((pane) => Number(getComputedStyle(pane).opacity) > 0.95).length);

  test("lights its windows one by one on the way down the page", async ({ page }) => {
    await page.goto("/");
    await expect.poll(() => lights(page)).toBe(1);
    await page.evaluate(() => window.scrollTo({ top: (document.documentElement.scrollHeight - innerHeight) * 0.5, behavior: "instant" }));
    await expect.poll(() => lights(page)).toBe(2);
    await page.evaluate(() => window.scrollTo({ top: document.documentElement.scrollHeight, behavior: "instant" }));
    await expect.poll(() => lights(page)).toBe(4);
  });

  for (const width of [320, 390, 768, 1440]) {
    test(`stays at the left end of the menu, open or small, and never touches the words, at ${width} wide`, async ({ page }) => {
      await page.setViewportSize({ width, height: 844 });
      await page.goto("/");
      const nav = page.getByRole("navigation", { name: "Primary" });
      const gaps = async (words: Locator) => {
        const [box, mark, first] = await Promise.all([nav, nav.locator("svg:has([data-light])"), words].map(async (part) => (await part.boundingBox())!));
        return { edge: Math.round(mark.x - box.x), words: first.x - mark.x - mark.width };
      };
      const links = nav.getByRole("link");
      await expect(links.first()).toHaveAccessibleName("DUX, home");
      for (const link of await links.all()) expect((await link.boundingBox())!.height).toBeGreaterThanOrEqual(44);
      const open = await gaps(links.nth(1));
      expect(open.words).toBeGreaterThan(8);
      await page.evaluate(() => window.scrollTo(0, 1200));
      await page.evaluate(() => window.scrollTo(0, 1100));
      await expect(nav).toHaveAttribute("data-island", "here");
      await page.waitForTimeout(700);
      expect((await gaps(nav.getByRole("button"))).edge).toBe(open.edge);
    });
  }
});

test.describe("The pointer", () => {
  const tag = (page: Page) => page.locator("[data-pointer-tag] p");

  test("is cut from paper, with a hand over anything you can click", async ({ page }) => {
    await page.goto("/");
    const cursor = (selector: string) => page.locator(selector).first().evaluate((el) => getComputedStyle(el).cursor);
    expect(await cursor("h1")).toMatch(/arrow.*auto$/);
    expect(await cursor("nav a")).toMatch(/hand.*pointer$/);
    for (const file of ["arrow", "arrow-2x", "hand", "hand-2x"]) expect((await page.request.get(`/pointer/${file}.png`)).ok()).toBe(true);
  });

  test("carries a tag that says what a click will do, and drops it when there is nothing to say", async ({ page }) => {
    await page.goto("/");
    const scrap = page.locator("#approach .scrap").first();
    await scrap.evaluate((el) => el.scrollIntoView({ block: "center", behavior: "instant" }));
    // Not hover(): it can scroll the page itself, and the scrap then glides away from the pointer.
    const { x, y, width, height } = (await scrap.boundingBox())!;
    await page.mouse.move(x + width / 2, y + height / 2);
    await expect(tag(page)).toHaveText("Open");
    const near = async () => {
      const [on, words] = [(await scrap.boundingBox())!, (await tag(page).boundingBox())!];
      return Math.hypot(words.x - on.x - on.width / 2, words.y - on.y - on.height / 2);
    };
    await expect.poll(near).toBeLessThan(60);
    await page.mouse.move(4, 4);
    await expect(tag(page)).toHaveCount(0);
  });

  test("has no tag when motion is reduced", async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto("/");
    await page.locator("#approach .scrap").first().hover();
    await expect(page.locator("[data-pointer-tag]")).toHaveCount(0);
  });
});

test.describe("Nav island on a touch screen", () => {
  test.use({ hasTouch: true, viewport: { width: 390, height: 844 } });

  test("opens on a tap and closes again as you scroll on", async ({ page }) => {
    await page.goto("/");
    await page.evaluate(() => window.scrollTo(0, 1200));
    await page.evaluate(() => window.scrollTo(0, 1100));
    const nav = page.getByRole("navigation", { name: "Primary" });
    await nav.getByRole("button", { name: /^Open menu/ }).tap();
    await expect(nav).toHaveAttribute("data-island", "links");
    await page.evaluate(() => window.scrollTo(0, 1500));
    await expect(nav).toHaveAttribute("data-island", "here");
  });

  test("leaves while you read down, and comes back when you scroll up, tab to it or copy the email", async ({ page }) => {
    await page.goto("/");
    const nav = page.getByRole("navigation", { name: "Primary" });
    const to = (y: number) => page.evaluate((y) => window.scrollTo({ top: y, behavior: "instant" }), y);
    await to(700);
    await expect(nav).not.toBeInViewport();
    await to(1400);
    await expect(nav).not.toBeInViewport();
    await to(1340);
    await expect(nav).toBeInViewport({ ratio: 0.9 });
    await to(1500);
    await expect(nav).not.toBeInViewport();
    await page.keyboard.press("Tab");
    await nav.getByRole("button", { name: /^Open menu/ }).focus();
    await expect(nav).toBeInViewport({ ratio: 0.9 });
    await page.getByRole("button", { name: "Copy email" }).click();
    await expect(nav).toHaveAttribute("data-island", "message");
    await expect(nav).toBeInViewport({ ratio: 0.9 });
  });
});

test.describe("The end of the page", () => {
  const angle = (page: Page) =>
    page.locator("#contact .wheel-frame").evaluate((el) => parseFloat(getComputedStyle(el).rotate) || 0);
  const wheel = (page: Page) => page.getByRole("button", { name: "Spin the big wheel" });

  test("carries the About wall on into the footer with no band between them", async ({ page }) => {
    await page.goto("/");
    const join = await page.evaluate(() => {
      const footer = document.querySelector("#contact")!;
      const [above, below] = [document.querySelector("main")!, footer].map((el) => el.getBoundingClientRect());
      const painted = [footer, footer.firstElementChild!].map((el) => getComputedStyle(el)).map((s) => [s.backgroundColor, s.backgroundImage]);
      return { gap: Math.round(below.top - above.bottom), painted };
    });
    expect(join).toEqual({ gap: 0, painted: Array(2).fill(["rgba(0, 0, 0, 0)", "none"]) });
  });

  test("spins the big wheel when you press it, and keeps every cabin level", async ({ page }) => {
    await page.goto("/");
    await wheel(page).scrollIntoViewIfNeeded();
    await wheel(page).focus();
    const before = await angle(page);
    await page.keyboard.press("Enter");
    await expect.poll(() => angle(page)).toBeGreaterThan(before + 90);
    const tilts = await page.locator("#contact .cabin").evaluateAll((cabins) =>
      cabins.map((c) => {
        const m = new DOMMatrix(getComputedStyle(c).transform);
        return Math.abs(Math.atan2(m.b, m.a));
      }),
    );
    expect(tilts).toHaveLength(24);
    expect(Math.max(...tilts)).toBeLessThan(0.01);
  });

  test("keeps the wheel still with reduced motion", async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto("/");
    await page.locator("#contact .wheel-frame").scrollIntoViewIfNeeded();
    await expect(wheel(page)).toHaveCount(0);
    expect(await angle(page)).toBe(0);
  });

  test("links to every section and case study from the footer", async ({ page }) => {
    await page.goto("/work/cursor");
    const footer = page.getByRole("navigation", { name: "Footer" });
    const hrefs = await footer.getByRole("link").evaluateAll((links) => links.map((l) => l.getAttribute("href")));
    expect(hrefs).toEqual(["/#work", "/#approach", "/#about", "/work/nextstep", "/work/cursor", "/work/quietly", "https://www.linkedin.com/in/diliprapaka", "/Dilip-Rapaka-CV.pdf"]);
    await footer.getByRole("link", { name: "How I work" }).click();
    await expect(page).toHaveURL(/\/#approach$/, { timeout: 15_000 });
    await expect(page.locator("#approach")).toBeInViewport({ timeout: 15_000 });
  });

  test("follows the theme on the Quietly page, like everywhere else", async ({ page }) => {
    await page.emulateMedia({ colorScheme: "light" });
    const heading = page.getByRole("heading", { name: "Hiring a junior designer? Let’s talk." });
    await page.goto("/work/cursor");
    const elsewhere = await heading.evaluate((el) => getComputedStyle(el).color);
    await page.goto("/work/quietly");
    await expect(heading).toHaveCSS("color", elsewhere);
  });
});

test.describe("Finding your way", () => {
  test("marks the section you are reading in the nav", async ({ page }) => {
    await page.goto("/");
    const nav = page.getByRole("navigation", { name: "Primary" });
    await expect(nav.locator("[aria-current]")).toHaveCount(0);
    await nav.getByRole("link", { name: "About" }).click();
    await expect(nav.locator("[aria-current]")).toHaveText("About");
  });

  test("offers a way to skip the nav", async ({ page }) => {
    await page.goto("/");
    await page.keyboard.press("Tab");
    await expect(page.getByRole("link", { name: "Skip to content" })).toBeFocused();
  });

  test("takes “Let’s talk” to the footer, where the email can be copied", async ({ page }) => {
    await page.goto("/");
    await page.locator("main").getByRole("link", { name: "Let’s talk" }).click();
    await expect(page).toHaveURL(/#contact$/);
    await expect(page.getByRole("button", { name: "Copy email" })).toBeInViewport({ timeout: 15_000 });
  });

  test("keeps round buttons round when the keyboard reaches them", async ({ page }) => {
    await page.goto("/");
    const button = page.getByRole("link", { name: "See my work" });
    const radius = () => button.evaluate((el) => parseFloat(getComputedStyle(el).borderRadius));
    const resting = await radius();
    await page.keyboard.press("Tab");
    await button.focus();
    await expect(button).toHaveCSS("outline-style", "solid");
    expect(await radius()).toBe(resting);
  });

  for (const width of [390, 1440, 1920, 2560]) {
    test(`starts every section on the same left edge at ${width}px`, async ({ page }) => {
      await page.setViewportSize({ width, height: Math.max(844, Math.round(width * 0.5625)) });
      await page.goto("/");
      const edges = await page.evaluate(() =>
        ["#work p", "#approach h2", "#about p", "#contact h2", "#contact .ground p"].map((s) =>
          Math.round(document.querySelector(s)!.getBoundingClientRect().left),
        ),
      );
      edges.push(await page.getByText("I turn hard problems").evaluate((el) => Math.round(el.getBoundingClientRect().left)));
      expect(new Set(edges).size, edges.join(", ")).toBe(1);
      expect(await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)).toBeLessThanOrEqual(0);
    });
  }

  test("copies the email address and says so", async ({ page, context }) => {
    await context.grantPermissions(["clipboard-read", "clipboard-write"]);
    await page.goto("/");
    await page.getByRole("button", { name: "Copy email" }).click();
    await expect(page.getByRole("button", { name: "Copied" })).toBeVisible();
    await expect(page.getByRole("navigation", { name: "Primary" })).toHaveAttribute("data-island", "message");
    expect(await page.evaluate(() => navigator.clipboard.readText())).toBe("dilipuxdesigner04@gmail.com");
  });

});

test.describe("Sharing the link", () => {
  for (const [path, title] of [
    ["/", "Dilip Rapaka, Product Designer"],
    ["/work/nextstep", "NextStep by Dilip Rapaka"],
    ["/work/cursor", "Cursor concept by Dilip Rapaka"],
    ["/work/quietly", "Quietly by Dilip Rapaka"],
  ] as const) {
    test(`shows a picture and title of its own for ${path}`, async ({ page, request }) => {
      await page.goto(path);
      const meta = (name: string) => page.locator(`meta[property="${name}"]`).getAttribute("content");
      expect(await meta("og:title")).toBe(title);
      expect(await meta("og:image:alt")).toBeTruthy();
      const { pathname } = new URL((await meta("og:image"))!);
      expect(pathname).toMatch(path === "/" ? /^\/opengraph-image/ : new RegExp(`^${path}/opengraph-image`));
      expect((await request.get(pathname)).headers()["content-type"]).toBe("image/jpeg");
    });
  }
});

test("tells search engines about every page, and only pages that open", async ({ page, request }) => {
  const robots = await (await request.get("/robots.txt")).text();
  expect(robots).toMatch(/^Allow: \/$/m);
  expect(robots).not.toContain("Disallow");
  const sitemap = robots.match(/^Sitemap: (https:\/\/\S+)$/m)![1];
  const xml = await (await request.get(new URL(sitemap).pathname)).text();
  const listed = [...xml.matchAll(/<loc>(.+?)<\/loc>/g)].map(([, url]) => new URL(url));
  expect(new Set(listed.map(({ origin }) => origin))).toEqual(new Set([new URL(sitemap).origin]));
  for (const { pathname } of listed) expect((await request.get(pathname, { maxRedirects: 0 })).status(), pathname).toBe(200);
  await page.goto("/");
  const studies = await page.locator('a[href^="/work/"]').evaluateAll((links) => links.map((link) => new URL((link as HTMLAnchorElement).href).pathname));
  expect(listed.map(({ pathname }) => pathname).sort()).toEqual(["/", ...new Set(studies)].sort());
});

test("proves to Google that the site is his", async ({ page }) => {
  await page.goto("/");
  await expect(page.locator('meta[name="google-site-verification"]')).toHaveAttribute("content", "-0ibKpr6zIEzglh0H23KwRGCMkpa1D3Ix1Oo74enxGA");
});

test("buttons ease into the press instead of jumping", async ({ page }) => {
  for (const route of ["/", "/work/quietly", "/work/cursor", "/no-such-page"]) {
    await page.goto(route);
    const jumps = await page.locator('[class*="active:scale"]').evaluateAll((all) =>
      all.filter((el) => !/\bscale\b/.test(getComputedStyle(el).transitionProperty)).map((el) => el.textContent),
    );
    expect(await page.locator('[class*="active:scale"]').count(), route).toBeGreaterThan(0);
    expect(jumps, route).toEqual([]);
  }
});

test("menu and footer links are at least 44px tall on a phone", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/");
  const heights = await page.locator('nav[aria-label="Primary"] ul a, #contact a').evaluateAll((links) => links.map((a) => Math.round((a as HTMLElement).offsetHeight)));
  expect(heights.length).toBeGreaterThan(10);
  expect(Math.min(...heights)).toBeGreaterThanOrEqual(44);
});

test("the night footer loads every picture it needs", async ({ page }) => {
  const missing: string[] = [];
  page.on("response", (r) => {
    if (r.status() >= 400) missing.push(r.url());
  });
  await page.goto("/");
  await page.getByRole("switch").first().click();
  const art = page.locator('#contact img[src*="night"]');
  await expect(art).toHaveCount(2);
  for (const picture of await art.all()) {
    await picture.scrollIntoViewIfNeeded();
    await expect.poll(() => picture.evaluate((img: HTMLImageElement) => img.naturalWidth)).toBeGreaterThan(0);
  }
  await expect(page.locator(".cabin").first()).toHaveCSS("background-image", /cabin-night/);
  expect(missing).toEqual([]);
});
