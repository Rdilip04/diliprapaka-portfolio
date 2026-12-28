"use client";

import { useLayoutEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { AnimatePresence, motion } from "motion/react";
import { useAnnouncement } from "@/lib/island";
import { PROJECTS } from "@/lib/projects";
import { usePrefersReducedMotion } from "@/lib/use-media";
import { LightSwitch } from "./light-switch";
import { Logo } from "./logo";
import { PointerTag } from "./pointer-tag";
import { useActiveSection } from "./use-active-section";
import { useIsland } from "./use-island";

const LINKS = [
  { label: "Work", id: "work" },
  { label: "About", id: "about" },
  { label: "Contact", id: "contact" },
] as const;

// "approach" has no link of its own, but reading it is no longer reading Work.
const IDS = [...LINKS.map((l) => l.id), "approach"];
const NAMES: Record<string, string> = { work: "Work", about: "About", contact: "Contact", approach: "How I work" };

const SPRING = { type: "spring", stiffness: 420, damping: 30, mass: 0.9 } as const;
const HIDDEN = { opacity: 0, scale: 0.9, filter: "blur(6px)" };
const SHOWN = { opacity: 1, scale: 1, filter: "blur(0px)" };

// Phosphor's check-circle-bold (phosphoricons.com, MIT licence).
const CHECK = "M176.49,95.51a12,12,0,0,1,0,17l-56,56a12,12,0,0,1-17,0l-24-24a12,12,0,1,1,17-17L112,143l47.51-47.52A12,12,0,0,1,176.49,95.51ZM236,128A108,108,0,1,1,128,20,108.12,108.12,0,0,1,236,128Zm-24,0a84,84,0,1,0-84,84A84.09,84.09,0,0,0,212,128Z";

export function Nav() {
  const path = usePathname();
  const home = path === "/";
  const active = useActiveSection(IDS);
  const still = usePrefersReducedMotion();
  const message = useAnnouncement();
  const { ref, open, away, hold, handlers } = useIsland();
  const full = useRef<HTMLDivElement>(null);
  const small = useRef<HTMLDivElement>(null);
  const [size, setSize] = useState<{ width: number; height: number }>();

  const here = home ? NAMES[active ?? ""] ?? "Dilip" : PROJECTS.find((p) => path.endsWith(p.slug))?.title ?? "Menu";
  const showing = message ? "message" : open ? "links" : "here";

  useLayoutEffect(() => {
    const box = showing === "links" ? full.current : small.current;
    if (!box) return;
    const measure = () => setSize({ width: box.offsetWidth, height: box.offsetHeight });
    const observer = new ResizeObserver(measure);
    observer.observe(box);
    measure();
    return () => observer.disconnect();
  }, [showing, here]);

  const openAndEnter = () => {
    hold();
    requestAnimationFrame(() => full.current?.querySelector("a")?.focus({ preventScroll: true }));
  };

  return (
    <header className="pointer-events-none fixed inset-x-0 top-0 z-50 flex justify-end px-3 pt-3 sm:px-5 sm:pt-4">
      <a
        href="#main"
        className="pointer-events-auto sr-only focus:not-sr-only focus:absolute focus:left-5 focus:top-5 focus:rounded-full focus:bg-ink focus:px-5 focus:py-3 focus:text-sm focus:font-medium focus:text-paper"
      >
        Skip to content
      </a>
      <motion.nav
        ref={ref}
        aria-label="Primary"
        data-island={showing}
        data-away={(away && !message) || undefined}
        initial={false}
        animate={size}
        transition={still ? { duration: 0 } : SPRING}
        {...handlers}
        className="island pointer-events-auto relative overflow-hidden rounded-[1.75rem] text-ink"
      >
        <motion.div
          ref={full}
          inert={showing !== "links"}
          initial={false}
          animate={showing === "links" ? SHOWN : HIDDEN}
          transition={{ duration: still ? 0 : showing === "links" ? 0.22 : 0.15 }}
          className="flex w-max origin-top-right items-center pr-1.5"
        >
          {/* The D is the mark below, which stays put while everything else changes. */}
          <Link
            href={home ? "#main" : "/"}
            aria-label="DUX, home"
            className="flex min-h-14 min-w-13 items-center pl-[2.4rem] pr-2 font-poster text-[2rem] leading-none tracking-[-0.02em] sm:pl-[2.6rem]"
          >
            <span className="max-sm:hidden">UX</span>
          </Link>
          <ul className="flex items-center sm:ml-3">
            {LINKS.map(({ label, id }) => (
              <li key={id}>
                <Link
                  href={home ? `#${id}` : `/#${id}`}
                  aria-current={home && active === id ? "location" : undefined}
                  className="inline-flex min-h-11 items-center rounded-full px-3 text-sm font-medium transition-colors hover:bg-ink/8 aria-[current=location]:bg-ink/14 sm:px-4 lg:text-base"
                >
                  {label}
                </Link>
              </li>
            ))}
          </ul>
          <LightSwitch />
        </motion.div>

        <AnimatePresence initial={false}>
          {showing !== "links" && (
            <motion.div
              key={showing}
              initial={HIDDEN}
              animate={SHOWN}
              exit={{ ...HIDDEN, transition: { duration: still ? 0 : 0.15 } }}
              transition={{ duration: still ? 0 : 0.22 }}
              className="absolute right-0 top-0 origin-top-right"
            >
              <div ref={small} className="w-max">
                {showing === "message" ? (
                  <p aria-hidden className="flex min-h-12 items-center gap-2.5 px-5 text-sm font-medium">
                    <svg viewBox="0 0 256 256" className="size-5 fill-cobalt-ink"><path d={CHECK} /></svg>
                    {message}
                  </p>
                ) : (
                  <button
                    type="button"
                    aria-expanded={false}
                    aria-label={`Open menu. You are reading ${here}`}
                    onClick={openAndEnter}
                    className="flex min-h-12 cursor-pointer items-center rounded-full pl-11 pr-5 text-sm font-medium sm:pl-12 lg:text-base"
                  >
                    {here}
                  </button>
                )}
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        <Logo
          className={`pointer-events-none absolute left-4 top-1/2 h-[1.375rem] -translate-y-1/2 transition-opacity duration-150 sm:left-5 ${
            showing === "message" ? "opacity-0" : ""
          }`}
        />
      </motion.nav>
      <PointerTag />
    </header>
  );
}
