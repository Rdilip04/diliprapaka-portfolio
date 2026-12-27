import type { ReactNode } from "react";

// The card faces are laid out at 170px wide and scaled as one piece, so the
// smaller phone badge is the same design rather than a re-flowed one.
const DESIGN_WIDTH = 170;

export function ScaledCard({ width, children }: { width: number; children: ReactNode }) {
  return (
    <div
      className="h-full origin-top-left"
      style={{ width: DESIGN_WIDTH, height: DESIGN_WIDTH * 1.5, transform: `scale(${width / DESIGN_WIDTH})` }}
    >
      {children}
    </div>
  );
}
