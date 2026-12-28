import type { Page } from "@playwright/test";

/** Breaks the homepage's own content until the page is told to mend it. */
export const breakPage = (page: Page) =>
  page.addInitScript(() => {
    const Real = window.IntersectionObserver;
    window.IntersectionObserver = class extends Real {
      constructor(callback: IntersectionObserverCallback, options?: IntersectionObserverInit) {
        if (options?.rootMargin?.startsWith("100%") && !("mended" in window)) throw new Error("Broken on purpose");
        super(callback, options);
      }
    };
  });

/** Breaks something every page needs, the error page included. */
export const breakSite = (page: Page) =>
  page.addInitScript(() => {
    window.matchMedia = () => {
      throw new Error("Broken on purpose");
    };
  });

/** What a visitor meets while the site is being updated: `file` is gone until `back()`. Counts how often the page loads. */
export async function loseFiles(page: Page, file: string | RegExp) {
  const state = { gone: true, loads: 0 };
  await page.route(file, (route) => (state.gone ? route.fulfill({ status: 404, body: "" }) : route.fallback()));
  page.on("domcontentloaded", () => state.loads++);
  return { loads: () => state.loads, back: () => (state.gone = false) };
}
