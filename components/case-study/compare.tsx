"use client";

import { useRef } from "react";
import Image from "next/image";

interface Side {
  src: string;
  alt: string;
  name: string;
}

/** Drag, or use the arrow keys, to wipe between a screen before a change and after it. */
export function Compare({ before, after, label, shape, sizes, start = 50 }: {
  before: Side;
  after: Side;
  /** What the slider does, for screen readers. */
  label: string;
  /** The picture's proportions and corners. */
  shape: string;
  sizes: string;
  /** Where the line rests at first, in per cent. */
  start?: number;
}) {
  const frame = useRef<HTMLDivElement>(null);
  return (
    <figure>
      <div ref={frame} className={`compare hung relative overflow-hidden bg-white ${shape}`} style={{ "--at": start / 100 } as React.CSSProperties}>
        <Image src={before.src} alt={before.alt} fill sizes={sizes} className="object-cover" />
        <div className="compare-after absolute inset-0">
          <Image src={after.src} alt={after.alt} fill sizes={sizes} className="object-cover" />
        </div>
        <input
          type="range"
          min={0}
          max={100}
          defaultValue={start}
          aria-label={label}
          onChange={(e) => frame.current?.style.setProperty("--at", String(Number(e.target.value) / 100))}
          className="compare-range peer absolute inset-0 m-0 h-full w-full cursor-ew-resize touch-pan-y appearance-none bg-transparent"
        />
        <span aria-hidden className="compare-line pointer-events-none absolute inset-y-0 w-1 -translate-x-1/2 bg-[#2f2be6]" />
        <span aria-hidden className="compare-grip pointer-events-none absolute top-1/2 grid h-12 w-12 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full bg-[#2f2be6] peer-focus-visible:outline-3 peer-focus-visible:outline-offset-3 peer-focus-visible:outline-[#2f2be6]">
          <svg viewBox="0 0 24 24" className="h-6 w-6 fill-none stroke-[#f4f3ee] stroke-2" strokeLinecap="round" strokeLinejoin="round">
            <path d="m9 7-5 5 5 5M15 7l5 5-5 5" />
          </svg>
        </span>
      </div>
      <figcaption className="mt-4 flex justify-between text-base font-semibold text-ink lg:text-lg">
        <span>{before.name}</span>
        <span>{after.name}</span>
      </figcaption>
    </figure>
  );
}
