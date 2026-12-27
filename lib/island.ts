import { useSyncExternalStore } from "react";

// A short message for the nav island to show, sent from anywhere on the page.
let message: string | null = null;
let timer: ReturnType<typeof setTimeout> | undefined;
const listeners = new Set<() => void>();
const set = (next: string | null) => {
  message = next;
  listeners.forEach((notify) => notify());
};

export function announce(text: string) {
  clearTimeout(timer);
  set(text);
  timer = setTimeout(() => set(null), 2400);
}

export const useAnnouncement = () =>
  useSyncExternalStore(
    (notify) => {
      listeners.add(notify);
      return () => listeners.delete(notify);
    },
    () => message,
    () => null,
  );
