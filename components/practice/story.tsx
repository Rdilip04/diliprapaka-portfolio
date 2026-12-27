"use client";

import type { ReactNode, Ref } from "react";
import Link from "next/link";

export interface Step {
  id: "ask" | "draw" | "build" | "test";
  /** Tailwind classes for the flat ink, the halftone over it and the lettering. */
  ink: string;
  dots: string;
  lettering: string;
  /** Names the torn edges and wrinkles in /public/wall/how. */
  tear: { wide: string; tall: string; wear: string };
  body: string;
  link?: { href: string; label: string };
  exhibit: ReactNode;
}

const texture = (name: string) => `url("/wall/how/${name}.webp")`;

/** One step of "How I work", printed on a full sheet that opens over the page. */
export function Story({ step, near, onClose, ref }: { step: Step; near: boolean; onClose: () => void; ref: Ref<HTMLDialogElement> }) {
  const { id, ink, dots, lettering, tear, body, link, exhibit } = step;
  const vars = {
    "--wide-sheet": texture(`${tear.wide}-sheet`),
    "--wide-ink": texture(`${tear.wide}-ink`),
    "--wide-worn": texture(`${tear.wear}-worn`),
    "--wide-creases": texture(`${tear.wear}-creases`),
    "--tall-sheet": texture(`${tear.tall}-sheet`),
    "--tall-ink": texture(`${tear.tall}-ink`),
  } as React.CSSProperties;

  return (
    <dialog
      ref={ref}
      aria-labelledby={`story-${id}`}
      data-near={near || undefined}
      onCancel={(e) => {
        e.preventDefault();
        onClose();
      }}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      className="story fixed inset-0 m-0 h-full max-h-none w-full max-w-none place-items-center overflow-y-auto bg-transparent px-2 py-8"
    >
      <div data-sheet style={vars} className="pasted @container relative w-[min(92vw,max(50svh,18rem))] landscape:w-[min(92vw,88rem,150svh)]">
        <button
          type="button"
          onClick={onClose}
          className="absolute -top-3 right-2 z-10 min-h-12 rounded-full bg-[#0b0d12] px-6 text-base font-medium text-[#f2f4f8] transition-transform duration-200 focus-visible:rounded-full! active:scale-[0.97] landscape:right-6"
        >
          Close
        </button>
        <div className="story-sheet torn relative grid aspect-[0.56] bg-[#f4f3ee] landscape:aspect-[1.9]">
          <div className={`story-ink torn relative grid ${ink}`}>
            <div aria-hidden className={`halftone absolute inset-0 ${dots}`} />
            <div aria-hidden className="story-worn absolute inset-0 bg-size-[100%_100%]" />
            <div className="relative grid grid-rows-[auto_auto_1fr] gap-[5cqw] px-[8cqw] pb-[9cqw] pt-[8cqw] landscape:grid-cols-[40cqw_1fr] landscape:grid-rows-[auto_1fr] landscape:gap-x-[4cqw] landscape:gap-y-[2cqw] landscape:px-[4cqw] landscape:py-[4.2cqw]">
              <h3 id={`story-${id}`} className={`font-poster text-[27cqw] font-bold leading-[0.8] first-letter:uppercase landscape:text-[17cqw] ${lettering}`}>
                {id}.
              </h3>
              <div className="-rotate-[0.6deg] self-end drop-shadow-[-3px_5px_4px_rgb(27_35_88/0.3)]">
                <p
                  className="torn text-pretty bg-[#fbfaf6] px-[1.5em] py-[1.35em] text-[clamp(1.0625rem,4.4cqw,1.75rem)] leading-[1.42] text-[#14181f] landscape:text-[clamp(1rem,1.62cqw,1.5rem)]"
                  style={{ maskImage: texture("scrap3-sheet") }}
                >
                  {body}
                  {link && (
                    <>
                      {" "}
                      <Link href={link.href} className="inline-block font-semibold text-[#2521b0] underline decoration-2 underline-offset-4 hover:decoration-[3px]">
                        {link.label}
                      </Link>
                    </>
                  )}
                </p>
              </div>
              <div className="@container w-full self-center landscape:col-start-2 landscape:row-span-2 landscape:row-start-1">{exhibit}</div>
            </div>
          </div>
          <div aria-hidden className="story-creases pointer-events-none absolute inset-0 bg-size-[100%_100%] opacity-60 mix-blend-hard-light" />
        </div>
      </div>
    </dialog>
  );
}
