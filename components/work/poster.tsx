"use client";

import { useEffect, useEffectEvent, useRef, type PointerEvent, type ReactNode } from "react";
import Link from "next/link";
import { animate, useInView, useMotionValue, useScroll, useTransform, type MotionValue } from "motion/react";
import type { Project } from "@/lib/projects";
import { usePrefersReducedMotion } from "@/lib/use-media";
import { useNear } from "@/lib/use-near";
import { usePaper } from "./paper/use-paper";

/**
 * One row of the list: a project screen-printed on a sheet that starts as a ball
 * of paper and unfolds when you reach it, with what it is and what came of it set large beside it. Each
 * poster has its own torn edge, wrinkles and wear, named after it in /public/wall.
 * The words beside it stay in the reading font, so the poster is the only thing shouting.
 */
export function Poster({
  project, ink, dots, line, type, turn, picture,
}: {
  project: Project;
  /** The two printed colours: the flat ground, and the halftone over it. */
  ink: string;
  dots: string;
  /** What the poster says. The name is set beside it, so never repeat it here. */
  line: string;
  type: string;
  /** How the ball is lying. Declare it once, outside the component. */
  turn: readonly [number, number, number];
  picture: (progress: MotionValue<number>) => ReactNode;
}) {
  const ref = useRef<HTMLLIElement>(null);
  const sheet = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const link = useRef<HTMLAnchorElement>(null);
  const ball = useRef<HTMLButtonElement>(null);
  const still = usePrefersReducedMotion();
  const near = useNear(ref);
  const reached = useInView(sheet, { once: true, amount: 0.4, margin: "0px 0px -20% 0px" });
  const { state, open, lean } = usePaper(project.slug, sheet, canvas, turn);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start 0.55", "end 0.95"] });
  // Scrolling moves the picture on, unless the sheet was a ball: then it plays once, when opened.
  const played = useMotionValue(-1);
  const progress = useTransform(() => {
    const [scrolled, shown] = [scrollYProgress.get(), played.get()];
    if (still) return 1;
    return shown < 0 ? scrolled : shown;
  });
  useEffect(() => {
    if (state === "ball") played.set(0);
  }, [state, played]);
  const texture = (kind: string) => `url("/wall/${project.slug}-${kind}.webp")`;

  const follow = (e: PointerEvent<HTMLButtonElement>) => {
    if (e.pointerType !== "mouse") return;
    const box = e.currentTarget.getBoundingClientRect();
    lean(((e.clientX - box.left) / box.width) * 2 - 1, ((e.clientY - box.top) / box.height) * 2 - 1);
  };
  const unfold = async () => {
    // The ball is about to go, so if it has the focus the poster takes it.
    if (document.activeElement === ball.current) link.current?.focus({ preventScroll: true });
    await open();
    animate(played, 1, { duration: 3.2, delay: 0.5, ease: "easeInOut" });
  };
  const arrive = useEffectEvent(unfold);
  useEffect(() => {
    if (state === "ball" && reached) void arrive();
  }, [state, reached]);

  return (
    <li ref={ref} data-paper={state} className={`${near ? "" : "far"} relative [--sheet:100%] sm:[--sheet:80%] lg:[--sheet:48%]`}>
      <Link ref={link} href={`/work/${project.slug}`} className="poster group grid gap-x-[5%] gap-y-7 outline-none lg:grid-cols-[var(--sheet)_1fr] lg:items-center">
        <div ref={sheet} className="pasted @container relative aspect-[7/6] w-(--sheet) lg:w-full lg:self-start">
          <div className="torn absolute inset-0 bg-[#f4f3ee]" style={{ maskImage: texture("sheet") }}>
            <div className={`torn absolute inset-0 ${ink}`} style={{ maskImage: texture("ink") }}>
              <div aria-hidden className={`halftone absolute inset-0 ${dots}`} />
              <p className={`absolute z-[1] whitespace-pre-line font-poster font-bold leading-[0.86] tracking-[-0.02em] ${type}`}>{line}</p>
              <div aria-hidden className="absolute inset-0 z-[2] bg-size-[100%_100%]" style={{ backgroundImage: texture("worn") }} />
              <div className="absolute inset-0 z-[3]">{picture(progress)}</div>
            </div>
            <div aria-hidden className="absolute inset-0 z-[4] bg-size-[100%_100%] opacity-70 mix-blend-hard-light" style={{ backgroundImage: texture("creases") }} />
          </div>
        </div>
        <div>
          <div className="max-w-[19em] text-pretty text-[clamp(1.625rem,2.75vw,3rem)] leading-[1.16] tracking-[-0.025em] text-ink">
            <h3 translate="no" className="inline font-bold">{project.title}.</h3> <p className="inline">{project.description}</p>
          </div>
          <dl className="mt-7 grid grid-cols-[auto_1fr] items-baseline gap-x-5 gap-y-2 text-base leading-snug text-ink lg:mt-9 lg:text-lg lg:leading-snug">
            <dt className="text-ink/80">Result</dt>
            <dd className="max-w-[24em] text-balance text-xl font-semibold leading-snug text-cobalt-ink lg:text-2xl lg:leading-snug">{project.outcome}</dd>
            <dt className="text-ink/80">Project</dt>
            <dd className="text-pretty">{project.role}</dd>
          </dl>
          <span className="mt-7 inline-block text-lg font-semibold leading-tight text-ink underline decoration-cobalt decoration-[3px] underline-offset-[0.4em] transition-[text-decoration-thickness,translate] duration-200 group-hover:decoration-[6px] group-active:translate-y-0.5 lg:mt-9 lg:text-xl">
            Read case study
          </span>
        </div>
      </Link>
      {/* Until the sheet is open it takes the clicks, so a double click cannot fall through to the link. */}
      <div className={`absolute left-0 top-0 aspect-[7/6] w-(--sheet) ${state === "flat" ? "pointer-events-none" : ""}`}>
        <canvas ref={canvas} aria-hidden className="paper pointer-events-none absolute max-w-none" />
        {state === "ball" && (
          <button
            ref={ball}
            type="button"
            aria-label={`Unfold ${project.title}`}
            onClick={unfold}
            onPointerMove={follow}
            onPointerLeave={() => lean(0, 0)}
            className="absolute left-1/2 top-1/2 aspect-square h-[74%] -translate-x-1/2 -translate-y-1/2 cursor-pointer rounded-full focus-visible:outline-3 focus-visible:outline-offset-4"
          />
        )}
      </div>
    </li>
  );
}
