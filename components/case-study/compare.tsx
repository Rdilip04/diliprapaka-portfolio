"use client";

import { useRef } from "react";
import Image from "next/image";

const START = 50;

/** Drag, or use the arrow keys, to wipe between a screen before testing and after it. */
export function Compare({ before, after, sizes }: { before: { src: string; alt: string }; after: { src: string; alt: string }; sizes: string }) {
  const frame = useRef<HTMLDivElement>(null);
  return (
    <figure>
      <div ref={frame} className="compare hung relative aspect-[770/962] overflow-hidden rounded-[2.5%/2%] bg-white" style={{ "--at": START / 100 } as React.CSSProperties}>
        <Image src={before.src} alt={before.alt} fill sizes={sizes} className="object-cover" />
        <div className="compare-after absolute inset-0">
          <Image src={after.src} alt={after.alt} fill sizes={sizes} className="object-cover" />
        </div>
        <input
          type="range"
          min={0}
          max={100}
          defaultValue={START}
          aria-label="Show more of the screen before testing, or after it"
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
        <span>Before testing</span>
        <span>After</span>
      </figcaption>
    </figure>
  );
}
