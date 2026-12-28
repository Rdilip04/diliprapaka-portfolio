"use client";

import Image from "next/image";
import { motion } from "motion/react";
import { usePrefersReducedMotion } from "@/lib/use-media";
import { Enlarge } from "./enlarge";
import { Phone } from "./phone";

const SKETCH = { src: "/nextstep/home-1-sketch-trimmed.webp", alt: "Pen sketch of the home screen, with appointments in the first box" };

const STAGES = [
  { screen: "home-2-lofi", name: "Wireframe.", change: "The streak is the headline.", alt: "Grey wireframe of the home screen, headed “5-Day Streak!”", width: "sm:w-[19%]" },
  { screen: "home-3-midfi", name: "First colour.", change: "The streak moves into a small ring.", alt: "Teal version of the home screen, headed “Recovery Journey so far”", width: "sm:w-[21%]" },
  { screen: "home-4-hifi", name: "Final.", change: "Stronger blue, clearer tabs and a call button.", alt: "Final home screen in bright blue, with today’s three exercises and one Start workout button", width: "sm:w-[24%]" },
];

const caption = "mt-4 text-pretty text-base leading-snug text-ink lg:text-lg lg:leading-snug";

/** The home screen growing up, left to right: each stage is bigger than the last and arrives after it. */
export function HomeStages() {
  const still = usePrefersReducedMotion();
  const arrive = (order: number) => ({
    "data-reveal": true,
    initial: { opacity: 0, y: 48 },
    whileInView: { opacity: 1, y: 0 },
    viewport: { once: true, amount: 0.25 },
    transition: still ? { duration: 0 } : { duration: 0.6, delay: order * 0.16, ease: [0.22, 1, 0.36, 1] as const },
  });

  return (
    <div className="grid grid-cols-2 gap-x-5 gap-y-10 sm:flex sm:items-start sm:justify-between lg:max-w-[84rem] sm:gap-x-0">
      <motion.figure {...arrive(0)} className="sm:w-[18%]">
        <Enlarge src={SKETCH.src} alt={SKETCH.alt} width={783} height={1483} corners="rounded-[2px]" className="hung aspect-[436/826] w-full -rotate-2">
          <Image src={SKETCH.src} alt={SKETCH.alt} fill sizes="(min-width: 640px) 20vw, 45vw" className="object-cover" />
        </Enlarge>
        <figcaption className={caption}><b className="font-semibold">Sketch.</b> Appointments come first.</figcaption>
      </motion.figure>
      {STAGES.map(({ screen, name, change, alt, width }, i) => (
        <motion.figure key={screen} {...arrive(i + 1)} className={width}>
          <Phone screen={screen} alt={alt} sizes="(min-width: 640px) 27vw, 45vw" className="hung w-full" />
          <figcaption className={caption}><b className="font-semibold">{name}</b> {change}</figcaption>
        </motion.figure>
      ))}
    </div>
  );
}
