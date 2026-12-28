"use client";

import Image from "next/image";
import { motion, useTransform, type MotionValue } from "motion/react";

export interface Exposure {
  src: string;
  alt: string;
}

function Frame({
  exposure, index, last, progress, wipe, sizes, className,
}: {
  exposure: Exposure;
  index: number;
  last: number;
  progress: MotionValue<number>;
  wipe: boolean;
  sizes: string;
  className: string;
}) {
  // Frame 0 is always there; each later one arrives in its own share of the scroll.
  const arrival = useTransform(progress, [(index - 1) / last, index / last], [0, 1]);
  const clipPath = useTransform(arrival, (v) => `inset(0 0 ${wipe ? (1 - v) * 100 : v >= 0.5 ? 0 : 100}% 0)`);
  const edge = useTransform(arrival, (v) => `${v * 100}%`);
  const edgeOpacity = useTransform(arrival, [0, 0.02, 0.98, 1], [0, 1, 1, 0]);

  return (
    <>
      {/* Each picture is on a layer of its own. Otherwise each step repaints the whole poster: tears, creases, shadow and all. */}
      <motion.div className="absolute inset-0 will-change-transform" style={index === 0 ? undefined : { clipPath }}>
        <Image src={exposure.src} alt={index === last ? exposure.alt : ""} fill sizes={sizes} className={`${className} will-change-transform`} />
      </motion.div>
      {wipe && index > 0 && (
        <motion.div aria-hidden style={{ top: edge, opacity: edgeOpacity }} className="absolute inset-x-0 h-0.5 bg-[#2f2be6] will-change-transform" />
      )}
    </>
  );
}

/** The same screen at each stage of the work, one replacing the last as you scroll. */
export function Exposures({
  frames, progress, wipe = false, sizes, className = "object-cover",
}: {
  frames: readonly Exposure[];
  progress: MotionValue<number>;
  wipe?: boolean;
  sizes: string;
  className?: string;
}) {
  return frames.map((exposure, i) => (
    <Frame
      key={exposure.src}
      exposure={exposure}
      index={i}
      last={frames.length - 1}
      progress={progress}
      wipe={wipe}
      sizes={sizes}
      className={className}
    />
  ));
}
