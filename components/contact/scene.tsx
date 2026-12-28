"use client";

import { type CSSProperties, useRef } from "react";
import Image from "next/image";
import { animate, motion, type MotionStyle, useMotionValue, useScroll, useTransform } from "motion/react";
import { usePrefersReducedMotion } from "@/lib/use-media";

const CABINS = Array.from({ length: 24 }, (_, i) => `${i * 15}deg`);

function Print({ layer }: { layer: "far" | "near" }) {
  return (["light", "night"] as const).map((theme) => (
    <Image
      key={theme}
      src={`/footer/${layer}-${theme}.webp`}
      alt=""
      width={2880}
      height={1010}
      sizes="(min-width: 58rem) 100vw, 40rem"
      className={`pointer-events-none absolute inset-0 size-full max-w-none ${theme === "light" ? "dark:hidden" : "hidden dark:block"}`}
    />
  ));
}

/**
 * The view at the end of the page, printed from Dilip's own photos in one ink.
 * It has no sky of its own: the page behind it is the sky. The wheel turns as
 * you scroll, and a click gives it a push.
 */
export function Scene() {
  const ref = useRef<HTMLDivElement>(null);
  const still = usePrefersReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end end"] });
  const pushed = useMotionValue(0);
  const turn = useTransform(() => `${still ? 0 : scrollYProgress.get() * 60 + pushed.get()}deg`);
  const push = (by: number, duration: number) => animate(pushed, pushed.get() + by, { duration, ease: [0.16, 0.7, 0.3, 1] });

  return (
    <div ref={ref} className="scene relative">
      <Print layer="far" />
      <motion.div aria-hidden className="wheel @container" style={{ "--turn": turn } as MotionStyle}>
        <div className="wheel-frame absolute inset-0" />
        {CABINS.map((at) => (
          <div key={at} className="cabin" style={{ "--at": at } as CSSProperties} />
        ))}
      </motion.div>
      <Print layer="near" />
      {!still && (
        <button
          type="button"
          aria-label="Spin the big wheel"
          data-tag="Spin"
          onClick={() => push(200, 4.5)}
          onPointerEnter={(e) => e.pointerType === "mouse" && push(9, 1.2)}
          className="wheel cursor-pointer rounded-full text-ink focus-visible:outline-3 focus-visible:outline-offset-4"
        />
      )}
    </div>
  );
}
