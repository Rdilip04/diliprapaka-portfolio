"use client";

import { useRef, useState, type ReactNode } from "react";

const MOMENTS = [
  { clip: "reminder", when: "10:15 pm.", what: "A reminder, before you’re deep in a video.", alt: "The lock screen at 10:15 pm. Quietly says Nori is getting sleepy", place: "" },
  { clip: "break", when: "10:31 pm.", what: "One tap, and the phone rests until morning.", alt: "Nori asleep on a dark island, with a break running until 7 am", place: "sm:mt-[3.4cqw]" },
  { clip: "firstlight", when: "First light.", what: "New shoots have grown.", alt: "Dawn over the island, as Nori wakes up", place: "" },
];

/** One press plays the evening from left to right: each phone starts when the one before it has finished. The words sit above the button. */
export function Evening({ children }: { children: ReactNode }) {
  const phones = useRef<(HTMLVideoElement | null)[]>([]);
  const [state, setState] = useState<"ready" | "playing" | "done">("ready");

  const play = (index: number) => {
    phones.current[index]?.play().catch(() => setState("ready"));
  };
  const press = () => {
    phones.current.forEach((phone) => {
      if (!phone) return;
      phone.pause();
      phone.currentTime = 0;
    });
    if (state === "playing") {
      setState("ready");
      return;
    }
    setState("playing");
    play(0);
  };
  const finish = (index: number) => {
    if (index === MOMENTS.length - 1) setState("done");
    else play(index + 1);
  };

  return (
    <>
      <div>
        {children}
        <button
          type="button"
          onClick={press}
          className="mt-[7cqw] min-h-14 rounded-lg bg-[#2f2be6] px-6 text-lg font-semibold text-[#f4f3ee] transition-[scale,background-color] duration-150 hover:bg-[#2521b0] active:scale-[0.98] sm:mt-[3cqw] lg:px-8 lg:text-xl"
        >
          {{ ready: "Play the evening", playing: "Stop", done: "Play it again" }[state]}
        </button>
      </div>
      <ol className="grid gap-x-[3.4cqw] gap-y-[10cqw] sm:grid-cols-3">
        {MOMENTS.map(({ clip, when, what, alt, place }, i) => (
          <li key={clip} className={`grid grid-cols-[34cqw_1fr] items-center gap-x-[5cqw] sm:block ${place}`}>
            <video
              ref={(el) => { phones.current[i] = el; }}
              muted
              playsInline
              preload="none"
              poster={`/quietly/clips/${clip}.webp`}
              aria-label={alt}
              onEnded={() => finish(i)}
              className="aspect-[780/1688] w-full rounded-[13%/6%] bg-[#0e1714] object-cover shadow-[-1.4cqw_1.6cqw_0_#2521b0] sm:shadow-[-0.7cqw_0.8cqw_0_#2521b0]"
            >
              <source src={`/quietly/clips/${clip}.mp4`} type="video/mp4" />
            </video>
            <p className="text-pretty text-lg leading-snug sm:mt-[2.2cqw] lg:text-xl lg:leading-snug"><b>{when}</b> {what}</p>
          </li>
        ))}
      </ol>
    </>
  );
}
