"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { useInView } from "motion/react";
import { usePrefersReducedMotion } from "@/lib/use-media";

interface Year {
  year: string;
  what: string;
  where: string;
  alt: string;
  size: [number, number];
  /** The torn sheet in /public/wall it is printed on, and its inks. */
  tear: "nextstep" | "cursor";
  ink: string;
  dots: string;
  lettering: string;
  tilt: string;
  /** Where the cut-out and the label sit, in hundredths of the poster's width. */
  me: string;
  label: string;
  /** His own photo, printed into the poster behind the year or over it. */
  scene: { file: string; size: [number, number]; at: string; over?: boolean; film?: string };
}

const YEARS: Year[] = [
  {
    year: "2023",
    what: "BSc Multimedia & Animation",
    where: "Loyola Academy, Hyderabad",
    alt: "Dilip Rapaka in a white shirt and jacket, printed in blue dots",
    size: [1472, 1696],
    tear: "nextstep",
    ink: "bg-[#f0efe9]",
    dots: "bg-[#c3c9dd] mask-[url(/wall/dots-side.webp)]",
    lettering: "text-[#2f2be6]",
    tilt: "-rotate-[3.4deg]",
    me: "bottom-[-4cqw] left-[13cqw] w-[88cqw] md:left-[30cqw] md:w-[62cqw]",
    label: "left-[-3cqw] md:bottom-[4cqw]",
    scene: { file: "tree", size: [1500, 1425], at: "bottom-[-2cqw] left-[-14cqw] w-[96cqw] md:left-[-14cqw] md:w-[88cqw]" },
  },
  {
    year: "2024",
    what: "UI/UX Designer",
    where: "Rapshift, March 2023 to December 2024",
    alt: "A close-up of Dilip Rapaka, printed in black dots",
    size: [1472, 1696],
    tear: "cursor",
    ink: "bg-[#a9b9f4]",
    dots: "bg-[#7f93ec] mask-[url(/wall/dots-fall.webp)]",
    lettering: "text-[#2521b0]",
    tilt: "rotate-[2.6deg]",
    me: "bottom-[-38cqw] left-0 w-[108cqw] md:bottom-[-49cqw] md:left-[13cqw] md:w-[94cqw]",
    label: "left-[-3cqw] md:bottom-[-1cqw]",
    scene: { file: "clouds", size: [1400, 664], at: "left-[-6cqw] top-[-2cqw] w-[150cqw] md:w-[116cqw]" },
  },
  {
    year: "2025",
    what: "1st place, Innovation Fest",
    where: "Birmingham City University, with NextStep",
    alt: "Dilip Rapaka in a beige suit and a dark green shirt",
    size: [1320, 1630],
    tear: "nextstep",
    ink: "bg-[#ffc647]",
    dots: "bg-[#ff9f0f] mask-[url(/wall/dots-sun.webp)]",
    lettering: "text-[#2521b0]",
    tilt: "-rotate-[1.6deg]",
    me: "bottom-[-6cqw] left-[4cqw] w-[78cqw] md:left-[8cqw] md:w-[58cqw]",
    label: "right-[-2cqw] rotate-[1.6deg] md:bottom-[7cqw]",
    scene: { file: "wheel", size: [1080, 1256], at: "inset-0 size-full object-cover object-[50%_40%]", film: "/about/wheel-ride.mp4" },
  },
  {
    year: "2026",
    what: "MSc User Experience Design, Merit",
    where: "Birmingham City University",
    alt: "Dilip Rapaka in a graduation cap and gown",
    size: [1112, 1662],
    tear: "cursor",
    ink: "bg-[#3a36f0]",
    dots: "bg-[#14106e] mask-[url(/wall/dots-fall.webp)]",
    lettering: "text-[#ffcf2e]",
    tilt: "rotate-[0.9deg]",
    me: "bottom-[-30cqw] left-[12cqw] w-[80cqw] md:bottom-[-31cqw] md:left-[24cqw] md:w-[64cqw]",
    label: "left-[-3cqw] md:bottom-[4cqw]",
    scene: { file: "tower", size: [970, 1325], at: "bottom-[-6cqw] left-[-10cqw] w-[72cqw] md:bottom-[-26cqw] md:left-[-1cqw] md:w-[58cqw]", over: true },
  },
];

const LATEST = YEARS.length - 1;

/** A photo of his, printed in the poster's inks. The film plays once each time its poster is pasted. */
function Scene({ file, size, at, film, playing }: Year["scene"] & { playing: boolean }) {
  const video = useRef<HTMLVideoElement>(null);
  useEffect(() => {
    if (!video.current) return;
    if (!playing) return video.current.pause();
    video.current.currentTime = 0;
    // A browser that will not play it keeps the first frame, which is the picture underneath.
    video.current.play().catch(() => {});
  }, [playing]);
  return (
    <>
      <Image src={`/about/${file}.webp`} alt="" width={size[0]} height={size[1]} sizes="(min-width: 64rem) 44rem, 66vw" className={`absolute h-auto max-w-none ${at}`} />
      {film && <video ref={video} src={film} muted playsInline preload="none" aria-hidden tabIndex={-1} className={`absolute max-w-none ${at}`} />}
    </>
  );
}

function Poster({ entry, layer, playing }: { entry: Year; layer: number; playing: boolean }) {
  const { year, what, where, alt, size, tear, ink, dots, lettering, tilt, me, label, scene } = entry;
  const texture = (kind: string) => `url("/wall/${tear}-${kind}.webp")`;
  return (
    <div data-poster={year} data-top={layer === LATEST || undefined} className="absolute inset-0 isolate" style={{ zIndex: layer, "--edge": texture("ink") } as React.CSSProperties}>
      <div className={`year-poster pasted absolute inset-0 ${tilt}`}>
        <div className="torn absolute inset-0 bg-[#f4f3ee]" style={{ maskImage: texture("sheet") }}>
          <div className={`torn absolute inset-0 ${ink}`} style={{ maskImage: texture("ink") }}>
            <div aria-hidden className={`halftone absolute inset-0 ${dots}`} />
            {!scene.over && <Scene {...scene} playing={playing && layer === LATEST} />}
            <p aria-hidden className={`absolute inset-x-0 top-[3cqw] text-center font-poster text-[50cqw] font-bold leading-[0.86] md:text-[47cqw] ${lettering}`}>
              {year}
            </p>
            {scene.over && <Scene {...scene} playing={false} />}
            <div aria-hidden className="absolute inset-0 bg-size-[100%_100%]" style={{ backgroundImage: texture("worn") }} />
          </div>
          <div aria-hidden className="absolute inset-0 bg-size-[100%_100%] opacity-55 mix-blend-hard-light" style={{ backgroundImage: texture("creases") }} />
        </div>
      </div>
      <div className="year-me pointer-events-none absolute inset-0">
        <Image src={`/about/${year}.webp`} alt={alt} width={size[0]} height={size[1]} sizes="(min-width: 64rem) 40rem, 66vw" className={`absolute h-auto max-w-none ${me}`} />
      </div>
      <div className={`year-label absolute bottom-[-10cqw] max-w-[84cqw] -rotate-2 md:max-w-[72cqw] ${label}`}>
        <p className="torn bg-[#fbfaf6] pb-[1.15rem] pl-[1.4rem] pr-[1.6rem] pt-4 text-[max(1rem,2.4cqw)] leading-[1.4] text-[#14181f]" style={{ maskImage: "url(/wall/how/scrap3-sheet.webp)" }}>
          <strong className="block font-semibold">{what}</strong>
          {where}
        </p>
      </div>
    </div>
  );
}

/** Four years, four posters on one pile. Picking a year pastes its poster on top. */
export function Years() {
  const pile = useRef<HTMLDivElement>(null);
  const timers = useRef<number[]>([]);
  const [order, setOrder] = useState(() => YEARS.map((_, i) => i));
  const still = usePrefersReducedMotion();
  const seen = useInView(pile, { once: true, amount: 0.5 });

  const paste = (i: number) => setOrder((was) => [...was.filter((n) => n !== i), i]);
  const stop = () => timers.current.forEach(clearTimeout);

  // Goes through the years once, the first time the pile is on screen.
  useEffect(() => {
    if (!seen || still) return;
    timers.current = YEARS.map((_, i) => window.setTimeout(() => paste(i), 200 + i * 650));
    return stop;
  }, [seen, still]);

  return (
    <div>
      <div ref={pile} className="@container relative mx-auto mb-14 aspect-[0.86] w-full md:mb-0 md:aspect-[1.18] md:w-[min(100%,max(80svh,27rem))]">
        {YEARS.map((entry, i) => (
          <Poster key={entry.year} entry={entry} layer={order.indexOf(i)} playing={seen && !still} />
        ))}
      </div>
      <div role="group" aria-label="Pick a year" className="years mt-6 flex justify-between gap-x-1 md:justify-center md:gap-x-6">
        {YEARS.map(({ year, what, where }, i) => (
          <button
            key={year}
            type="button"
            aria-pressed={order[LATEST] === i}
            onClick={() => {
              stop();
              paste(i);
            }}
            className="min-h-12 cursor-pointer border-b-[5px] border-transparent px-2 pb-1.5 pt-2 font-poster text-[1.9rem] font-bold leading-none text-ink transition-[color,border-color,scale] duration-150 hover:border-ink/40 active:scale-[0.96] aria-pressed:border-current aria-pressed:text-paint md:text-[2.2rem]"
          >
            {year}
            <span className="sr-only">
              : {what}, {where}
            </span>
          </button>
        ))}
      </div>
    </div>
  );
}
