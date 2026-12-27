import { useEffect, useRef, useState, type FocusEvent, type PointerEvent as ReactPointerEvent } from "react";
import { useMotionValueEvent, useScroll } from "motion/react";

/**
 * Open at the top of the page, small once you are reading. Pointing at it,
 * tapping it or tabbing into it opens it again; leaving, scrolling on or
 * Escape closes it. `away` is true while reading down the page, for screens too
 * narrow to spare it the room.
 */
export function useIsland() {
  const ref = useRef<HTMLElement>(null);
  const openedAt = useRef(0);
  // Only a mouse can rest on it. A finger leaves :hover behind after a tap.
  const mouseOver = useRef(false);
  const [atTop, setAtTop] = useState(true);
  const [held, setHeld] = useState(false);
  const [away, setAway] = useState(false);
  // The furthest point reached in the current direction.
  const turn = useRef({ y: 0, away: false });
  const { scrollY } = useScroll();

  useMotionValueEvent(scrollY, "change", (y) => {
    setAtTop(y < 80);
    if (Math.abs(y - openedAt.current) > 60 && !mouseOver.current) setHeld(false);
    const last = turn.current;
    if (Math.abs(y - last.y) > 24 && y > last.y !== last.away) {
      turn.current = { y, away: !last.away };
      setAway(!last.away);
    } else if (y > last.y === last.away) last.y = y;
  });

  useEffect(() => {
    if (!held) return;
    const outside = (e: PointerEvent) => {
      if (!ref.current?.contains(e.target as Node)) setHeld(false);
    };
    const escape = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      const inside = ref.current?.contains(document.activeElement);
      setHeld(false);
      if (inside) requestAnimationFrame(() => ref.current?.querySelector<HTMLElement>("[aria-expanded]")?.focus());
    };
    document.addEventListener("pointerdown", outside);
    document.addEventListener("keydown", escape);
    return () => {
      document.removeEventListener("pointerdown", outside);
      document.removeEventListener("keydown", escape);
    };
  }, [held]);

  const hold = () => {
    openedAt.current = scrollY.get();
    setHeld(true);
  };
  const handlers = {
    onPointerEnter: (e: ReactPointerEvent) => {
      if (e.pointerType !== "mouse") return;
      mouseOver.current = true;
      hold();
    },
    onPointerLeave: (e: ReactPointerEvent) => {
      if (e.pointerType !== "mouse") return;
      mouseOver.current = false;
      setHeld(false);
    },
    onBlur: (e: FocusEvent<HTMLElement>) => {
      if (!e.currentTarget.contains(e.relatedTarget) && !mouseOver.current) setHeld(false);
    },
  };
  return { ref, open: atTop || held, away: away && !atTop && !held, hold, handlers };
}
