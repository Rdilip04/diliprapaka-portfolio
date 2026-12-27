"use client";

import { PROJECTS } from "@/lib/projects";
import { LoopingClip } from "./looping-clip";
import { Poster } from "./poster";

const TURN = [-0.9, 1.2, 0.3] as const;

/** Quietly's row, in the homepage list and at the end of the Cursor case study. */
export function QuietlyPoster() {
  return (
    <Poster
      project={PROJECTS[2]}
      turn={TURN}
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
  );
}
