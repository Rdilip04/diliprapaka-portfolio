"use client";

import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useMotionValue, useSpring, useTransform } from "motion/react";
import { useMedia, usePrefersReducedMotion } from "@/lib/use-media";

const SPRING = { stiffness: 420, damping: 34, mass: 0.7 };

/**
 * A paper tag that trails the pointer and says what a click will do, over
 * anything marked `data-tag`. The pointer itself is a CSS cursor (globals.css),
 * so it never lags; only the tag is on a spring. The idea of a name tag on its
 * own softer spring is from Smooth Cursor on 21st.dev (@rama, MIT).
 */
export function PointerTag() {
  const mouse = useMedia("(hover: hover) and (pointer: fine)");
  const still = usePrefersReducedMotion();
  return mouse && !still ? <Tag /> : null;
}

function Tag() {
  const [label, setLabel] = useState<string>();
  const box = useRef<HTMLDivElement>(null);
  const at = { x: useMotionValue(0), y: useMotionValue(0) };
  const x = useSpring(at.x, SPRING);
  const y = useSpring(at.y, SPRING);
  // Stays on the screen near its right and bottom edges.
  const left = useTransform(x, (v) => Math.min(v + 20, window.innerWidth - (box.current?.offsetWidth ?? 0) - 12));
  const top = useTransform(y, (v) => Math.min(v + 24, window.innerHeight - (box.current?.offsetHeight ?? 0) - 12));

  useEffect(() => {
    let shown: string | undefined;
    const move = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      const next = e.target instanceof Element ? e.target.closest<HTMLElement>("[data-tag]")?.dataset.tag : undefined;
      at.x.set(e.clientX);
      at.y.set(e.clientY);
      // Appears where the pointer is, instead of flying in from where it last was.
      if (next && !shown) {
        x.jump(e.clientX);
        y.jump(e.clientY);
      }
      if (next !== shown) setLabel((shown = next));
    };
    const leave = () => setLabel((shown = undefined));
    document.addEventListener("pointermove", move);
    // Scrolling changes what is under a pointer that has not moved.
    document.addEventListener("pointerover", move);
    document.documentElement.addEventListener("pointerleave", leave);
    return () => {
      document.removeEventListener("pointermove", move);
      document.removeEventListener("pointerover", move);
      document.documentElement.removeEventListener("pointerleave", leave);
    };
  }, [at.x, at.y, x, y]);

  return (
    <motion.div ref={box} aria-hidden data-pointer-tag style={{ x: left, y: top }} className="pointer-events-none fixed left-0 top-0 z-[60]">
      <AnimatePresence>
        {label && (
          <motion.p
            key={label}
            initial={{ opacity: 0, transform: "scale(0.9) rotate(-7deg)" }}
            animate={{ opacity: 1, transform: "scale(1) rotate(-3deg)" }}
            exit={{ opacity: 0, transform: "scale(0.95) rotate(-3deg)", transition: { duration: 0.1 } }}
            transition={{ duration: 0.18, ease: [0.22, 1, 0.36, 1] }}
            className="pointer-tag absolute left-0 top-0 w-max origin-top-left bg-[#0b0d12] px-4 py-2.5 font-poster text-xl leading-none text-[#f4f3ee]"
          >
            {label}
          </motion.p>
        )}
      </AnimatePresence>
    </motion.div>
  );
}
