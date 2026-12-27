"use client";

import { useState } from "react";
import Image from "next/image";

const START = { src: "/cursor/fix-asked.webp", alt: "The page before any changes: a small heading and a red button" };

const FIXES = [
  {
    name: "My first fix",
    after: { src: "/cursor/fix-waiting.webp", alt: "The same small heading and red button, now both tagged “Waiting”" },
    result: "Nothing has changed yet. The tags only say “Waiting”.",
  },
  {
    name: "The final version",
    after: { src: "/cursor/fix-changed.webp", alt: "A bigger heading and a black button, both tagged “Preview, not saved”" },
    result: "Both changes are there, tagged “Preview · not saved”.",
  },
];

/** Ask both versions for the same two changes, and see which one answers. */
export function TwoFixes() {
  const [asked, setAsked] = useState(false);
  return (
    <div>
      <button
        type="button"
        onClick={() => setAsked(!asked)}
        className="min-h-14 rounded-lg bg-[#2f2be6] px-5 text-base font-semibold text-[#f4f3ee] transition-[scale,background-color] duration-150 hover:bg-[#2521b0] active:scale-[0.98] sm:px-6 sm:text-lg lg:px-8 lg:text-xl"
      >
        {asked ? "Start again" : "Bigger heading, black button"}
      </button>
      <div aria-live="polite" className="mt-8 grid gap-x-8 gap-y-10 sm:grid-cols-2 lg:mt-10 lg:gap-x-12">
        {FIXES.map(({ name, after, result }) => (
          <figure key={name}>
            {/* Both pictures are already there, so the change is as instant as it was in the prototype. */}
            <div className="hung relative aspect-[630/478] overflow-hidden rounded-lg bg-[#faf9f5]">
              {[START, after].map(({ src, alt }, i) => (
                <Image key={src} src={src} alt={alt} fill sizes="(min-width: 640px) 47vw, 90vw" className={`object-cover ${asked === (i === 1) ? "" : "invisible"}`} />
              ))}
            </div>
            <figcaption className="mt-4 text-pretty text-lg leading-snug text-ink lg:text-xl lg:leading-snug">
              <b>{name}.</b> {asked ? result : "Press the button to ask for both changes."}
            </figcaption>
          </figure>
        ))}
      </div>
    </div>
  );
}
