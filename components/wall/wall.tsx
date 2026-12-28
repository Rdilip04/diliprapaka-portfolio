"use client";

import { useEffect, useRef } from "react";
import { usePrefersReducedMotion } from "@/lib/use-media";
import { mountWallLight } from "./wall-light";

/**
 * The lit wall everything on the homepage hangs on. If WebGL is missing, the
 * plain wall colour underneath is the page background and nothing else changes.
 */
export function Wall() {
  const host = useRef<HTMLDivElement>(null);
  const still = usePrefersReducedMotion();

  useEffect(() => {
    // A frame later, so a visitor who wants less motion does not start it twice.
    let stop: (() => void) | undefined;
    const start = requestAnimationFrame(() => {
      if (host.current) stop = mountWallLight(host.current, still);
    });
    return () => {
      cancelAnimationFrame(start);
      stop?.();
    };
  }, [still]);

  return <div ref={host} aria-hidden data-wall className="fixed inset-0 -z-10 bg-wall" />;
}
