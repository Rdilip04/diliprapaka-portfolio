"use client";

import { setDark, useIsDark } from "@/lib/theme";

/** A wall switch: up is day, down is night. */
export function LightSwitch() {
  const dark = useIsDark();
  return (
    <button
      type="button"
      role="switch"
      aria-checked={dark}
      aria-label={dark ? "Switch to light theme" : "Switch to dark theme"}
      onClick={() => setDark(!dark)}
      className="group grid h-11 w-11 shrink-0 place-items-center rounded-full"
    >
      <span
        aria-hidden
        className="relative block h-7 w-[1.15rem] rounded-[5px] border border-ink/45 bg-linear-to-b from-ink/12 to-ink/5 p-[2px] group-hover:border-ink/70"
      >
        <span
          className={`block h-3 w-full rounded-[3px] bg-ink shadow-sm transition-transform duration-150 motion-reduce:transition-none ${
            dark ? "translate-y-[0.625rem]" : ""
          }`}
        />
      </span>
    </button>
  );
}
