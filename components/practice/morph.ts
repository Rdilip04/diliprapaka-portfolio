const NAME = "scrap";
let latest: ViewTransition | null = null;

/** Holds the scrollbar's place while the page behind a dialog is locked, if it has one. */
export function holdScrollbar() {
  const page = document.documentElement;
  page.style.scrollbarGutter = window.innerWidth > page.clientWidth ? "stable" : "";
}

/** Grows one element into another while `change` swaps them, where the browser can. */
export async function morph(from: HTMLElement, to: HTMLElement, change: () => void, still: boolean) {
  if (still || !document.startViewTransition) return change();
  from.style.viewTransitionName = NAME;
  const transition = document.startViewTransition(() => {
    from.style.viewTransitionName = "";
    change();
    to.style.viewTransitionName = NAME;
  });
  latest = transition;
  // The page cannot be clicked while it animates, so an impatient press ends the animation.
  const hurry = () => transition.skipTransition();
  window.addEventListener("pointerdown", hurry);
  await transition.finished;
  window.removeEventListener("pointerdown", hurry);
  // Closing a sheet that is still opening starts a new one, which needs the name.
  if (latest === transition) to.style.viewTransitionName = "";
}
