import { useEffect, useRef, useState, type RefObject } from "react";
import { usePrefersReducedMotion } from "@/lib/use-media";
import type { PaperScene } from "./paper-scene";

/**
 * flat: the poster itself. ball: crumpled up, waiting. opening: unfolding.
 * A poster is flat until its ball is ready, so nothing is lost if 3D never loads.
 * One you can already see stays flat, rather than crumpling in front of you.
 */
export type PaperState = "flat" | "ball" | "opening";

// Opened posters stay open when you come back from a case study.
const opened = new Set<string>();

export function usePaper(
  slug: string,
  host: RefObject<HTMLElement | null>,
  canvas: RefObject<HTMLCanvasElement | null>,
  turn: readonly [number, number, number],
) {
  const [state, setState] = useState<PaperState>("flat");
  const scene = useRef<PaperScene | null>(null);
  const still = usePrefersReducedMotion();

  useEffect(() => {
    const el = host.current;
    if (!el || still || opened.has(slug)) return;
    let gone = false;

    const prepare = async () => {
      try {
        const { mountPaper } = await import("./paper-scene");
        if (gone || !canvas.current) return;
        const mounted = await mountPaper(canvas.current, { print: `/work/${slug}.webp`, turn });
        const { top, bottom } = el.getBoundingClientRect();
        const seen = top < window.innerHeight && bottom > 0;
        if (gone || seen) return mounted.dispose();
        scene.current = mounted;
        setState("ball");
      } catch {
        setState("flat");
      }
    };
    const observer = new IntersectionObserver((entries) => {
      // A busy page can deliver "away" and "near" together, so look at every entry.
      if (!entries.some((entry) => entry.isIntersecting)) return;
      observer.disconnect();
      void prepare();
    }, { rootMargin: "120% 0px" });
    observer.observe(el);

    return () => {
      gone = true;
      observer.disconnect();
      scene.current?.dispose();
      scene.current = null;
      setState("flat");
    };
  }, [slug, host, canvas, turn, still]);

  const open = async () => {
    if (!scene.current || state !== "ball") return;
    setState("opening");
    opened.add(slug);
    await scene.current.crumple(0, 1.7);
    setState("flat");
  };

  return { state, open, lean: (x: number, y: number) => scene.current?.lean(x, y) };
}
