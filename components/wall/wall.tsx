"use client";

import { useEffect, useRef } from "react";
import { usePrefersReducedMotion } from "@/lib/use-media";
import { mountWallLight } from "./wall-light";

/**
 * The lit wall everything on the homepage hangs on. If WebGL is missing, the
 * plain wall colour underneath is the page background and nothing else changes.
 */
export function Wall() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const still = usePrefersReducedMotion();

  useEffect(() => {
    if (!canvasRef.current) return;
    return mountWallLight(canvasRef.current, still) ?? undefined;
  }, [still]);

  return (
    <div aria-hidden className="fixed inset-0 -z-10 bg-wall">
      <canvas ref={canvasRef} data-wall className="block h-full w-full" />
    </div>
  );
}
