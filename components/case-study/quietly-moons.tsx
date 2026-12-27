"use client";

import { useState } from "react";
import { Icon } from "@/components/quietly/icon";

type Night = "quiet" | "late" | "unknown";

// The sample month on the Nights screen, up to tonight. 1 October is a Wednesday there.
const LATE = [2, 5, 16];
const UNKNOWN = 9;
const NIGHTS = Array.from({ length: 18 }, (_, i) => i + 1);
const DAYS = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];

const kind = (date: number): Night => (LATE.includes(date) ? "late" : date === UNKNOWN ? "unknown" : "quiet");
const name = (date: number) => `${DAYS[(date + 1) % 7]} ${date} October`;

const SAID: Record<Night, { icon: "moon-fill" | "moon-bold" | "minus-bold"; short: string; long: string }> = {
  quiet: { icon: "moon-fill", short: "quiet night", long: "A quiet night. New shoots came up while you slept." },
  late: { icon: "moon-bold", short: "late night", long: "A late night. Nothing new grew, and nothing was lost." },
  unknown: { icon: "minus-bold", short: "no data", long: "The iPhone didn’t report this night, so it doesn’t count either way." },
};

/** The app's month of nights as a poster. They are radio buttons, so the whole month is one tab stop with arrow keys. */
export function Moons() {
  const [chosen, setChosen] = useState(16);
  return (
    <div className="grid gap-x-[5cqw] gap-y-[9cqw] sm:grid-cols-[52cqw_1fr] sm:items-center">
      <fieldset className="grid grid-cols-7 gap-y-[3cqw] sm:gap-y-[1.6cqw]">
        <legend className="sr-only">Choose a night in October</legend>
        {NIGHTS.map((date) => {
          const { icon, short } = SAID[kind(date)];
          return (
            <label
              key={date}
              className={`grid cursor-pointer justify-items-center gap-1 rounded-lg py-[1.4cqw] transition-colors duration-150 hover:bg-[#f4f3ee]/10 has-checked:bg-[#f4f3ee] has-checked:text-[#14106e] has-focus-visible:outline-3 has-focus-visible:outline-offset-2 has-focus-visible:outline-[#f4f3ee] sm:py-[0.9cqw] ${date === 1 ? "col-start-3" : ""} ${date === chosen ? "" : "text-[#ffd466]"}`}
            >
              <input type="radio" name="night" value={date} checked={date === chosen} onChange={() => setChosen(date)} aria-label={`${name(date)}, ${short}`} className="sr-only" />
              <Icon name={icon} className="block size-[8.6cqw] sm:size-[5.2cqw]" />
              <span aria-hidden className="text-base font-semibold leading-none lg:text-lg">{date}</span>
            </label>
          );
        })}
      </fieldset>
      <p aria-live="polite" className="min-h-[5em] text-pretty text-[6.4cqw] leading-[1.24] tracking-[-0.015em] sm:min-h-[6.2em] sm:text-[2.9cqw]">
        <b className="block">{name(chosen)}</b> {SAID[kind(chosen)].long}
      </p>
    </div>
  );
}
