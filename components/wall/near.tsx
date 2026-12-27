"use client";

import { useRef, type ReactNode } from "react";
import { useNear } from "@/lib/use-near";

/** Holds back the paper textures of a section until you are close to it. */
export function Near({ children }: { children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  const near = useNear(ref);
  return <div ref={ref} className={near ? undefined : "far"}>{children}</div>;
}
