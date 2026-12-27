"use client";

import { PROJECTS } from "@/lib/projects";
import { Exposures } from "./exposures";
import { LoopingClip } from "./looping-clip";
import { Poster } from "./poster";

const NEXTSTEP = [
  { src: "/nextstep/home-1-sketch.webp", alt: "" },
  { src: "/nextstep/home-2-lofi.webp", alt: "" },
  { src: "/nextstep/home-3-midfi.webp", alt: "" },
  { src: "/nextstep/home-4-hifi.webp", alt: "The NextStep home screen, taken from pen sketch to final design" },
];

const CURSOR = [
  { src: "/cursor/screen-preview.webp", alt: "" },
  { src: "/cursor/screen-selected.webp", alt: "" },
  { src: "/cursor/screen-compare.webp", alt: "The Cursor concept: a design becomes an editable page while the full build is still running" },
];

// How each ball is lying before you open it.
const TURN = { nextstep: [0, 1.2, 0.3], cursor: [0.9, 1.2, 0.3], quietly: [-0.9, 1.2, 0.3] } as const;

export function Work() {
  const [nextstep, cursor, quietly] = PROJECTS;
  return (
    <section id="work" data-hour="1" className="scroll-mt-4 overflow-x-clip gutter pb-24 pt-24 lg:pb-32 lg:pt-32">
      <h2 className="painted -ml-[0.04em] whitespace-nowrap font-poster text-[length:min(17vw,25svh,20.5rem)] font-bold leading-[0.8] tracking-[-0.03em]">Selected work</h2>
      <p className="mt-6 text-xl text-ink lg:mt-8">Every project starts as a mess.</p>
      <ul className="mt-10 grid gap-y-20 lg:gap-y-28">
        <Poster
          project={nextstep}
          turn={TURN.nextstep}
          ink="bg-[#3a36f0]"
          dots="bg-[#14106e] mask-[url(/wall/dots-fall.webp)]"
          line={"You’re home.\nNow what?"}
          type="left-[5.2%] top-[6.5%] text-[18.5cqw] text-[#f4f3ee]"
          picture={(progress) => (
            <div className="absolute left-1/2 top-[47%] aspect-[830/1686] w-[52%] -translate-x-1/2 overflow-hidden rounded-[13%/6.4%] bg-white shadow-[-2cqw_2.2cqw_0_#ffd466]">
              <Exposures frames={NEXTSTEP} progress={progress} wipe sizes="(min-width: 1024px) 30vw, 50vw" />
            </div>
          )}
        />
        <Poster
          project={cursor}
          turn={TURN.cursor}
          ink="bg-[#ffd466]"
          dots="bg-[#ffb021] mask-[url(/wall/dots-side.webp)]"
          line={"Edit while\nit builds."}
          type="left-[5.2%] top-[6.5%] text-[14.5cqw] text-[#2521b0]"
          picture={(progress) => (
            <div className="absolute bottom-[8%] right-[5.2%] aspect-[2160/1290] w-[76%] overflow-hidden rounded-[1.2cqw] bg-[#181818] shadow-[-1.8cqw_2cqw_0_#2521b0]">
              <Exposures frames={CURSOR} progress={progress} sizes="(min-width: 1024px) 50vw, 80vw" />
            </div>
          )}
        />
        <Poster
          project={quietly}
          turn={TURN.quietly}
          ink="bg-[#a9b9f4]"
          dots="bg-[#fff0c4] mask-[url(/wall/dots-sun.webp)]"
          line={"Good\nnight,\nphone."}
          type="left-[5.2%] top-[6.5%] text-[19cqw] text-[#2521b0]"
          picture={() => (
            <LoopingClip
              src="/quietly/clips/firstlight.mp4"
              poster="/quietly/clips/firstlight.webp"
              label="Quietly: a small grove waking up at first light"
              className="absolute right-[6%] top-[7%] aspect-[780/1688] w-[34%] rounded-[4.6cqw] object-cover shadow-[-1.8cqw_2cqw_0_#2521b0]"
            />
          )}
        />
      </ul>
    </section>
  );
}
