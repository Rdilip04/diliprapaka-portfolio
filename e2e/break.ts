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
