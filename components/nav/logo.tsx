"use client";

import { motion, useScroll, useTransform, type MotionValue } from "motion/react";

// A D that is also a window: four panes, read left to right. The favicon (app/icon.svg) is the same drawing.
const PANES = [
  "M0 0H9.8V13H0Z",
  "M12.2.2C18.4 1.3 21.8 5.9 22 13H12.2Z",
  "M0 15H9.8V28H0Z",
  "M12.2 15H22C21.8 22.1 18.4 26.7 12.2 27.8Z",
];

function Light({ d, order, progress }: { d: string; order: number; progress: MotionValue<number> }) {
  // The first light is always on. The other three come on as you go down the page.
  const opacity = useTransform(progress, [(order - 1) / 3, order / 3], [0, 1]);
  return <motion.path data-light d={d} className="fill-cobalt" style={{ opacity: order === 0 ? 1 : opacity }} />;
}

/** The mark. Its lights are how far down the page you are. */
export function Logo({ className }: { className: string }) {
  const { scrollYProgress } = useScroll();
  return (
    <svg aria-hidden viewBox="0 0 22 28" className={className}>
      <path d={PANES.join("")} className="fill-ink" />
      {PANES.map((d, order) => <Light key={d} d={d} order={order} progress={scrollYProgress} />)}
    </svg>
  );
}
