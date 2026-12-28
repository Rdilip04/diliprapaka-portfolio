import { test, expect, type Page } from "@playwright/test";
import { DAY, NIGHT } from "../components/wall/palette";
import { breakPage, breakSite } from "./break";

const ROUTES = ["/", "/work/nextstep", "/work/quietly", "/work/cursor", "/no-such-page"] as const;

// The homepage background is light that changes as you scroll. Text on it has
// to pass on every colour the wall can be, in and out of the sun.
const wallColours = (theme: "light" | "dark") =>
  (theme === "dark" ? NIGHT : DAY).flatMap((h) => [h.shade, h.sun]).map((c) => `rgb(${c.join(",")})`);

/** WCAG 2.2 AA target size (2.5.8). AAA / Apple HIG is 44. */
const MIN_TARGET = 24;

/**
 * Composite through a real canvas: Tailwind emits alpha colours as
 * `oklab(... / .7)`, and parsing that by regex silently yields garbage.
 */
const probe = (wall: string[]) => {
  const pen = document.createElement("canvas").getContext("2d", { willReadFrequently: true })!;
  const mixed = new Map<string, [number, number, number]>();
  const paint = (...layers: string[]) => {
    const key = layers.join("|");
    let colour = mixed.get(key);
    if (!colour) {
      for (const l of layers) {
        pen.fillStyle = l;
        pen.fillRect(0, 0, 1, 1);
      }
      const px = pen.getImageData(0, 0, 1, 1).data;
      mixed.set(key, (colour = [px[0], px[1], px[2]]));
    }
    return colour;
  };
  const lum = (c: [number, number, number]) => {
    const ch = (v: number) => {
      const n = v / 255;
      return n <= 0.03928 ? n / 12.92 : ((n + 0.055) / 1.055) ** 2.4;
    };
    return 0.2126 * ch(c[0]) + 0.7152 * ch(c[1]) + 0.0722 * ch(c[2]);
  };
  const solid = (colour: string) => paint("#000", colour).join() === paint("#fff", colour).join();
  /** Everything the text could be sitting on: see-through layers are mixed down to the first solid one, or to the wall. */
  const surfacesOf = (el: Element) => {
    const lit = document.querySelector("[data-wall]") !== null;
    const layers: string[] = [];
    let under = lit ? wall : ["rgb(255,255,255)"];
    for (let n: Element | null = el; n && n !== document.documentElement; n = n.parentElement) {
      // The wall covers the body.
      if (lit && n === document.body) break;
      const b = getComputedStyle(n).backgroundColor;
      if (solid(b)) {
        under = [b];
        break;
      }
      layers.unshift(b);
    }
    return under.map((base) => `rgb(${paint(base, ...layers).join()})`);
  };
  const opacityOf = (el: Element) => {
    let o = 1;
    for (let n: Element | null = el; n; n = n.parentElement) o *= parseFloat(getComputedStyle(n).opacity);
    return o;
  };
  const faded = (surface: string, colour: string, opacity: number) => {
    const [s, c] = [paint(surface), paint(surface, colour)];
    return c.map((v, i) => v * opacity + s[i] * (1 - opacity)) as [number, number, number];
  };

  const lowContrast: { text: string; ratio: number; needs: number }[] = [];
  const smallTargets: { label: string; w: number; h: number }[] = [];

  for (const el of document.querySelectorAll("body *")) {
    const cs = getComputedStyle(el);
    if (cs.display === "none" || cs.visibility === "hidden") continue;
    const r = el.getBoundingClientRect();

    const ownText = [...el.childNodes].some(
      (n) => n.nodeType === 3 && (n.textContent ?? "").trim().length > 1,
    );
    if (ownText && r.height > 1 && opacityOf(el) > 0.1) {
      const size = parseFloat(cs.fontSize);
      const bold = parseInt(cs.fontWeight, 10) >= 700;
      const large = size >= 24 || (bold && size >= 18.66);
      const ratio = Math.min(
        ...surfacesOf(el).map((surf) => {
          const [hi, lo] = [lum(faded(surf, cs.color, opacityOf(el))), lum(paint(surf))].sort((a, b) => b - a);
          return (hi + 0.05) / (lo + 0.05);
        }),
      );
      const needs = large ? 3 : 4.5;
      if (ratio < needs)
        lowContrast.push({
          text: (el.textContent ?? "").trim().slice(0, 30),
          ratio: +ratio.toFixed(2),
          needs,
        });
    }

    // sr-only skip links measure 1x1 until focused — not a real target.
    const srOnly = r.width <= 1 && r.height <= 1;
    if (
      el.matches("a,button,[role=switch]") &&
      r.width > 0 &&
      !srOnly &&
      (r.width < 24 || r.height < 24)
    ) {
      smallTargets.push({
        label: (el.textContent || el.getAttribute("aria-label") || "")
          .trim()
          .slice(0, 24),
        w: Math.round(r.width),
        h: Math.round(r.height),
      });
    }
  }

  const heads = [...document.querySelectorAll("h1,h2,h3,h4")].map((h) =>
    Number(h.tagName[1]),
  );
  let skips = 0;
  for (let i = 1; i < heads.length; i++) if (heads[i] - heads[i - 1] > 1) skips++;

  return {
    lowContrast,
    smallTargets,
    h1Count: heads.filter((h) => h === 1).length,
    skips,
    missingAlt: [...document.querySelectorAll("img")].filter(
      (i) => !i.hasAttribute("alt"),
    ).length,
    overflow:
      document.documentElement.scrollWidth -
      document.documentElement.clientWidth,
  };
};

/** Settle every scroll-triggered reveal so nothing is measured mid-animation. */
const settle = async (page: Page) => {
  await page.evaluate(async () => {
    const step = window.innerHeight / 2;
    for (let y = 0; y < document.body.scrollHeight; y += step) {
      window.scrollTo(0, y);
      await new Promise((r) => setTimeout(r, 80));
    }
    window.scrollTo(0, 0);
    // The scroll back is smooth, the nav recolours its links on the way, and
    // the About posters are still being pasted, ending on the newest year.
    const running = (selector: string) => document.querySelector(selector)?.getAnimations({ subtree: true }).some((a) => a.playState === "running");
    const pasting = () => running("#about") || document.querySelector(".years button:last-child")?.getAttribute("aria-pressed") === "false";
    const moving = () => window.scrollY > 0 || running("nav") || pasting();
    do await new Promise((r) => setTimeout(r, 250));
    while (moving());
  });
};

test("re-resolves every themed colour when the theme flips", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("switch").first().click();
  await page.waitForTimeout(500);

  // In dark mode --color-ink is #f3ecdf (oklab L ~0.94). Anything still
  // resolving near L 0.21 is holding the light theme's ink: Chrome does not
  // re-resolve var() for a property mid-transition, so `transition-colors`
  // elements keep the old colour unless the swap suppresses transitions.
  const stuck = await page.evaluate(() =>
    [...document.querySelectorAll("[class*='text-ink/']")]
      .filter((el) => {
        const L = getComputedStyle(el).color.match(/oklab\(([\d.]+)/)?.[1];
        return L !== undefined && Number(L) < 0.5;
      })
      .map((el) => (el.textContent || "").trim().slice(0, 24)),
  );

  expect(stuck, `holding light-mode ink in dark mode: ${JSON.stringify(stuck)}`).toEqual([]);
});

test.describe("Decorative background layers stay out of the way", () => {
  test("the grain overlay never intercepts a click", async ({ page }) => {
    await page.goto("/");

    // It is fixed across the whole viewport at z-100, above the nav. If it
    // ever stopped being pointer-events: none, nothing on the site would be
    // clickable, so this is checked by actually clicking through it.
    const grain = await page.evaluate(() => {
      const s = getComputedStyle(document.body, "::before");
      return { pointerEvents: s.pointerEvents, z: s.zIndex, painted: s.backgroundImage !== "none" };
    });
    expect(grain.painted, "grain is not painted").toBe(true);
    expect(grain.pointerEvents).toBe("none");

    await page.getByRole("link", { name: "See my work" }).first().click();
    await expect(page.locator("#work")).toBeInViewport();
  });
});

for (const theme of ["light", "dark"] as const) {
  test(`every "How I work" sheet meets WCAG AA in ${theme}`, async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto("/");
    if (theme === "dark") await page.getByRole("switch").first().click();
    for (const word of ["ask", "draw", "build", "test"]) {
      await page.getByRole("button", { name: `story behind “${word}”` }).click();
      const { lowContrast, smallTargets } = await page.evaluate(probe, wallColours(theme));
      expect({ word, lowContrast, smallTargets }).toEqual({ word, lowContrast: [], smallTargets: [] });
      await page.keyboard.press("Escape");
    }
  });
}

for (const theme of ["light", "dark"] as const) {
  test(`every "About" poster meets WCAG AA in ${theme}`, async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto("/");
    if (theme === "dark") await page.getByRole("switch").first().click();
    for (const year of ["2023", "2024", "2025", "2026"]) {
      await page.locator("#about").getByRole("button", { name: new RegExp(`^${year}`) }).click();
      const { lowContrast, smallTargets } = await page.evaluate(probe, wallColours(theme));
      expect({ year, lowContrast, smallTargets }).toEqual({ year, lowContrast: [], smallTargets: [] });
    }
  });
}

for (const [what, crash, theme] of [
  ["a page breaks", breakPage, "light"],
  ["a page breaks", breakPage, "dark"],
  ["the site cannot start", breakSite, "light"],
] as const) {
  test(`what you see when ${what} meets WCAG AA in ${theme}`, async ({ page }) => {
    await crash(page);
    await page.goto("/");
    await expect(page.getByRole("button", { name: "Try again" })).toBeVisible();
    if (theme === "dark") await page.getByRole("switch").click();
    await settle(page);
    const { lowContrast, smallTargets, h1Count, missingAlt } = await page.evaluate(probe, wallColours(theme));
    expect({ lowContrast, smallTargets, h1Count, missingAlt }).toEqual({ lowContrast: [], smallTargets: [], h1Count: 1, missingAlt: 0 });
  });
}

for (const route of ROUTES) {
  for (const [name, width, height] of [
    // 320 is the floor that matters: iPhone SE 1st gen, the Fold's cover
    // screen, and any laptop at 50% zoom. The footer email overflowed it by
    // 19px while 390 and 1280 both passed, so the matrix missed it entirely.
    ["narrow", 320, 720],
    ["phone", 375, 812],
    ["mobile", 390, 844],
    // Tablet in both orientations: 768 is the md breakpoint (work thumbnails,
    // About grid) and 1024 sits just under lg (Hero portrait), so each lands
    // on a different side of a layout switch.
    ["tablet", 768, 1024],
    ["tablet-landscape", 1024, 768],
    ["desktop", 1280, 900],
  ] as const) {
    for (const theme of ["light", "dark"] as const) {
      test(`${route} · ${name} · ${theme} meets WCAG AA`, async ({ page }) => {
        await page.setViewportSize({ width, height });
        await page.goto(route);
        if (theme === "dark") {
          const toggle = page.getByRole("switch");
          if (await toggle.count()) await toggle.first().click();
        }
        await settle(page);

        const r = await page.evaluate(probe, wallColours(theme));

        expect(
          r.lowContrast,
          `below AA: ${JSON.stringify(r.lowContrast)}`,
        ).toEqual([]);
        expect(
          r.smallTargets,
          `under ${MIN_TARGET}px: ${JSON.stringify(r.smallTargets)}`,
        ).toEqual([]);
        expect(r.h1Count, "exactly one h1").toBe(1);
        expect(r.skips, "no skipped heading levels").toBe(0);
        expect(r.missingAlt, "every image has alt text, or an empty alt when it is decorative").toBe(0);
        expect(r.overflow, "no horizontal scroll").toBeLessThanOrEqual(0);
      });
    }
  }
}
