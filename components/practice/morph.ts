const NAME = "scrap";
let latest: ViewTransition | null = null;
let named: HTMLElement | null = null;

/** Only one element may hold the name at a time, or the browser drops the animation. */
function giveName(el: HTMLElement | null) {
  if (named) named.style.viewTransitionName = "";
  if (el) el.style.viewTransitionName = NAME;
  named = el;
}

/** Holds the scrollbar's place while the page behind a dialog is locked, if it has one. */
export function holdScrollbar() {
  const page = document.documentElement;
  page.style.scrollbarGutter = window.innerWidth > page.clientWidth ? "stable" : "";
}

/** Grows one element into another while `change` swaps them, where the browser can. */
export async function morph(from: HTMLElement, to: HTMLElement, change: () => void, still: boolean) {
  if (still || !document.startViewTransition) return change();
  giveName(from);
  const transition = document.startViewTransition(() => {
    change();
    // A newer one may have started before this ran, and the name is then its own.
    if (latest === transition) giveName(to);
  });
  latest = transition;
  // Rejects when an animation is cut short, which is expected: the change still happens.
  transition.ready.catch(() => {});
  // The page cannot be clicked while it animates, so an impatient press ends the animation.
  const hurry = () => transition.skipTransition();
  window.addEventListener("pointerdown", hurry);
  await transition.finished;
  window.removeEventListener("pointerdown", hurry);
  if (latest === transition) giveName(null);
}
