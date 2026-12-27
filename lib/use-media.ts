import { useCallback, useSyncExternalStore } from "react";

/** A media query as state. `onServer` is what the first paint assumes. */
export function useMedia(query: string, onServer = false) {
  const subscribe = useCallback(
    (notify: () => void) => {
      const mq = window.matchMedia(query);
      mq.addEventListener("change", notify);
      return () => mq.removeEventListener("change", notify);
    },
    [query],
  );
  return useSyncExternalStore(subscribe, () => window.matchMedia(query).matches, () => onServer);
}

export const usePrefersReducedMotion = () => useMedia("(prefers-reduced-motion: reduce)");
