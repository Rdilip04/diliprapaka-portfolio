import type { CSSProperties } from "react";

const TURNS = ["left-top", "right-top", "left-bottom", "right-bottom"] as const;

/**
 * Where a poster used to hang: the wall it kept clean, and the four corners
 * that stayed stuck when it was ripped off. Fills its parent.
 */
export function TornOff() {
  return (
    <div aria-hidden className="gone absolute inset-0 @container">
      <div className="gone-patch absolute inset-0" />
      {TURNS.map((corner) => (
        <div key={corner} className="gone-corner pointer-events-none absolute inset-0" style={{ "--corner": corner.replace("-", " ") } as CSSProperties}>
          <div className={`gone-${corner} gone-sheet torn pointer-events-auto absolute inset-0 bg-[#f4f3ee]`}>
            <div className="gone-ink torn absolute inset-0 overflow-hidden bg-[#3a36f0]">
              <div className="halftone absolute inset-0 bg-[#14106e] mask-[url(/wall/dots-fall.webp)]" />
              <p className="absolute inset-0 grid place-items-center font-poster text-[74cqw] font-bold leading-none text-[#ffcf2e] max-sm:place-items-end max-sm:text-[130cqw] max-sm:leading-[0.8]">404</p>
              <div className="absolute inset-0 gone-worn bg-size-[100%_100%]" />
            </div>
            <div className="absolute inset-0 gone-creases bg-size-[100%_100%] opacity-60 mix-blend-hard-light" />
          </div>
        </div>
      ))}
    </div>
  );
}
