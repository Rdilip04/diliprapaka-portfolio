"use client";

import { useRef, type ReactNode } from "react";
import Image from "next/image";
import { motion, useInView } from "motion/react";
import { usePrefersReducedMotion } from "@/lib/use-media";
import { STEPS } from "./steps";
import { Story, type Step } from "./story";
import { morph } from "./morph";

const [ASK, DRAW, BUILD, TEST] = STEPS;

/** A torn bit of a poster, pasted into the sentence. It grows into the whole sheet. */
function Scrap({ step, onOpen, className, children }: { step: Step; onOpen: (scrap: HTMLElement) => void; className: string; children: ReactNode }) {
  const still = usePrefersReducedMotion();
  const order = STEPS.indexOf(step);
  const edge = (kind: string) => ({ maskImage: `url(/wall/how/scrap${order + 1}-${kind}.webp)` });
  return (
    <motion.button
      type="button"
      data-reveal
      data-tag="Open"
      aria-haspopup="dialog"
      onClick={(e) => onOpen(e.currentTarget)}
      initial={{ opacity: 0, scale: 1.5 }}
      whileInView={{ opacity: 1, scale: 1 }}
      viewport={{ once: true, amount: 0.6 }}
      transition={still ? { duration: 0 } : { duration: 0.45, delay: 0.1 + order * 0.08, ease: [0.22, 1, 0.36, 1] }}
      className={`scrap relative mx-[0.04em] inline-block h-[1.06em] cursor-pointer align-[-0.2em] ${className}`}
    >
      <span className="torn absolute inset-0 bg-[#f4f3ee]" style={edge("sheet")}>
        <span className={`torn absolute inset-0 ${step.ink} ${step.lettering}`} style={edge("ink")}>
          <span aria-hidden className={`halftone absolute inset-0 ${step.dots}`} />
          {children}
        </span>
      </span>
      <span className="sr-only">Open the story behind “{step.id}”.</span>
    </motion.button>
  );
}

export function Practice() {
  const section = useRef<HTMLElement>(null);
  const stories = useRef(new Map<string, HTMLDialogElement>());
  const opener = useRef<HTMLElement>(null);
  const still = usePrefersReducedMotion();
  // The sheets are heavy, so they load as you get close, ready to open at once.
  const near = useInView(section, { once: true, margin: "100% 0px" });

  const sheetOf = (story: HTMLDialogElement) => story.querySelector<HTMLElement>("[data-sheet]")!;
  const open = (id: string) => (scrap: HTMLElement) => {
    const story = stories.current.get(id);
    if (!story || story.open) return;
    opener.current = scrap;
    // Hold the scrollbar's place while the page behind is locked, if it has one.
    const page = document.documentElement;
    page.style.scrollbarGutter = window.innerWidth > page.clientWidth ? "stable" : "";
    morph(scrap, sheetOf(story), () => story.showModal(), still);
  };
  const close = (id: string) => () => {
    const story = stories.current.get(id);
    if (!story?.open || !opener.current) return;
    morph(sheetOf(story), opener.current, () => story.close(), still);
  };

  return (
    <section ref={section} id="approach" data-hour="2" className="flex flex-col justify-center gutter py-24 lg:min-h-svh lg:py-32">
      <h2 className="text-lead font-semibold text-ink">How I work</h2>
      <p className="mt-6 font-poster text-[15vw] font-bold leading-[1.14] md:text-[min(9.6vw,18.5svh,10.65rem)] md:leading-[1.08]">
        <span className="painted">I ask people</span>{" "}
        <Scrap step={ASK} onOpen={open("ask")} className="w-[2em] -rotate-[4deg]">
          <span className="absolute inset-0 grid place-items-center text-[0.34em] italic leading-none tracking-[-0.02em]">
            <span className="text-left">Paper plans<br />go missing</span>
          </span>
        </Scrap>{" "}
        <span className="painted">first, draw</span>{" "}
        <Scrap step={DRAW} onOpen={open("draw")} className="w-[1.62em] rotate-[3deg]">
          <Image src="/nextstep/home-1-sketch.webp" alt="" width={830} height={1686} sizes="110px" className="absolute left-[0.16em] top-[0.13em] h-auto w-[0.62em] -rotate-[5deg] rounded-[0.07em]" />
          <Image src="/nextstep/home-4-hifi.webp" alt="" width={830} height={1686} sizes="110px" className="absolute left-[0.82em] top-[0.13em] h-auto w-[0.62em] rotate-[4deg] rounded-[0.07em]" />
        </Scrap>{" "}
        <span className="painted">it in stages, build</span>{" "}
        <Scrap step={BUILD} onOpen={open("build")} className="w-[1.62em] -rotate-[3deg]">
          <Image src="/wall/how/ball-poster.webp" alt="" width={704} height={718} sizes="170px" className="absolute left-[0.33em] top-[0.04em] h-auto w-[0.96em]" />
        </Scrap>{" "}
        <span className="painted">it for real, then test</span>{" "}
        <Scrap step={TEST} onOpen={open("test")} className="w-[2em] rotate-[4deg]">
          <span className="absolute inset-0 grid place-content-center justify-items-center">
            <span className="text-[0.56em] leading-none tracking-[-0.03em]">84.5</span>{" "}
            <span className="text-[0.25em] leading-tight tracking-normal">usability score</span>
          </span>
        </Scrap>
        {"\u00a0"}
        <span className="painted">it.</span>
      </p>
      <p className="mt-8 text-xl text-ink">Pick a scrap to read its story.</p>
      {STEPS.map((step) => (
        <Story
          key={step.id}
          step={step}
          near={near}
          onClose={close(step.id)}
          ref={(el) => {
            if (el) stories.current.set(step.id, el);
            else stories.current.delete(step.id);
          }}
        />
      ))}
    </section>
  );
}
