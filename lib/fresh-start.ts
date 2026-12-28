// While a new version of the site goes live, a page can ask for a file that has
// just been replaced. Loading it again fetches the new version. Both functions are
// also written into the page as text (see FRESH_START), so they can use nothing from outside.

declare global {
  interface Window {
    fileMissing?: boolean;
  }
}

/** Loads the page again, at most once a minute. False if it stays: it has just tried, or the server cannot be reached. */
export async function loadAgain() {
  try {
    if (Date.now() - Number(sessionStorage.getItem("loaded-again")) < 60_000) return false;
    await fetch(location.href, { method: "HEAD", cache: "no-store" });
    sessionStorage.setItem("loaded-again", String(Date.now()));
  } catch {
    return false;
  }
  location.reload();
  return true;
}

function watch(again: () => void) {
  const missed = (url = "") => {
    if (!url.includes("/_next/static/")) return;
    window.fileMissing = true;
    // Later than this the page already works, and someone may be reading it.
    if (document.readyState !== "complete") again();
  };
  const early = performance.getEntriesByType("resource") as PerformanceResourceTiming[];
  missed(early.find((file) => file.responseStatus >= 400)?.name);
  window.addEventListener(
    "error",
    ({ target }) => {
      if (target instanceof HTMLScriptElement) missed(target.src);
      if (target instanceof HTMLLinkElement) missed(target.href);
    },
    true,
  );
}

/** Runs before the rest of the site, which may be what is missing. */
export const FRESH_START = `(${watch})(${loadAgain})`;
