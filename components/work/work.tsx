"use client";

import { CursorPoster } from "./cursor-poster";
import { NextStepPoster } from "./nextstep-poster";
import { QuietlyPoster } from "./quietly-poster";

export function Work() {
  return (
    <section id="work" data-hour="1" className="scroll-mt-4 overflow-x-clip gutter pb-24 pt-24 lg:pb-32 lg:pt-32">
      <h2 className="painted -ml-[0.04em] whitespace-nowrap font-poster text-[length:min(17vw,25svh,20.5rem)] font-bold leading-[0.8] tracking-[-0.03em]">Selected work</h2>
      <p className="mt-6 text-xl text-ink lg:mt-8">Every project starts as a mess.</p>
      <ul className="mt-10 grid gap-y-20 lg:gap-y-28">
        <NextStepPoster />
        <CursorPoster />
        <QuietlyPoster />
      </ul>
    </section>
  );
}
