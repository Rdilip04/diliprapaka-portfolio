"use client";

import { PROJECTS } from "@/lib/projects";
import { Exposures } from "./exposures";
import { Poster } from "./poster";

const SCREENS = [
  { src: "/cursor/screen-preview.webp", alt: "" },
  { src: "/cursor/screen-selected.webp", alt: "" },
  { src: "/cursor/screen-compare.webp", alt: "The Cursor concept: a design becomes an editable page while the full build is still running" },
];
const TURN = [0.9, 1.2, 0.3] as const;

/** Cursor's row, in the homepage list and at the end of the NextStep case study. */
export function CursorPoster() {
  return (
    <Poster
      project={PROJECTS[1]}
      turn={TURN}
      ink="bg-[#ffd466]"
      dots="bg-[#ffb021] mask-[url(/wall/dots-side.webp)]"
      line={"Edit while\nit builds."}
      type="left-[5.2%] top-[6.5%] text-[14.5cqw] text-[#2521b0]"
      picture={(progress) => (
        <div className="absolute bottom-[8%] right-[5.2%] aspect-[2160/1290] w-[76%] overflow-hidden rounded-[1.2cqw] bg-[#181818] shadow-[-1.8cqw_2cqw_0_#2521b0]">
          <Exposures frames={SCREENS} progress={progress} sizes="(min-width: 1024px) 50vw, 80vw" />
        </div>
      )}
    />
  );
}
