"use client";

import { PROJECTS } from "@/lib/projects";
import { Exposures } from "./exposures";
import { Poster } from "./poster";

const FRAMES = [
  { src: "/nextstep/home-1-sketch.webp", alt: "" },
  { src: "/nextstep/home-2-lofi.webp", alt: "" },
  { src: "/nextstep/home-3-midfi.webp", alt: "" },
  { src: "/nextstep/home-4-hifi.webp", alt: "The NextStep home screen, taken from pen sketch to final design" },
];

// How the ball is lying before you open it.
const TURN = [0, 1.2, 0.3] as const;

/** NextStep's row, in the homepage list and at the end of the Quietly case study. */
export function NextStepPoster() {
  return (
    <Poster
      project={PROJECTS[0]}
      turn={TURN}
      ink="bg-[#3a36f0]"
      dots="bg-[#14106e] mask-[url(/wall/dots-fall.webp)]"
      line={"You’re home.\nNow what?"}
      type="left-[5.2%] top-[6.5%] text-[18.5cqw] text-[#f4f3ee]"
      picture={(progress) => (
        <div className="absolute left-1/2 top-[47%] aspect-[830/1686] w-[52%] -translate-x-1/2 overflow-hidden rounded-[13%/6.4%] bg-white shadow-[-2cqw_2.2cqw_0_#ffd466]">
          <Exposures frames={FRAMES} progress={progress} wipe sizes="(min-width: 1024px) 30vw, 50vw" />
        </div>
      )}
    />
  );
}
