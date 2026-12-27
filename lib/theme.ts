import { useSyncExternalStore } from "react";

// The theme lives on <html>, outside React. Light on every load, on purpose:
// the page opens in the morning, and the dark theme is a switch you flip.
const subscribe = (notify: () => void) => {
  const observer = new MutationObserver(notify);
  observer.observe(document.documentElement, { attributes: true, attributeFilter: ["class"] });
  return () => observer.disconnect();
};

export const useIsDark = () =>
  useSyncExternalStore(subscribe, () => document.documentElement.classList.contains("dark"), () => false);

/**
 * Chrome does not re-resolve var() for a property that is mid-transition, so
 * transitions are switched off for the swap or some text keeps the old theme's
 * colour. Injected, because a class in globals.css loses to Tailwind's utilities.
 */
export function setDark(dark: boolean) {
  const style = document.createElement("style");
  style.textContent = "*,*::before,*::after{transition:none !important}";
  document.head.appendChild(style);
  document.documentElement.classList.toggle("dark", dark);
  void document.body.offsetHeight;
  requestAnimationFrame(() => requestAnimationFrame(() => style.remove()));
}
