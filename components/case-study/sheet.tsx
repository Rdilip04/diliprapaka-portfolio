import type { CSSProperties, ReactNode } from "react";

const texture = (name: string) => `url("/wall/how/${name}.webp")`;

/** A full-width poster pasted on the wall: tall paper on a phone, wide paper from `sm` up. */
export function Sheet({
  tear, wear, ink, dots, className = "", children,
}: {
  /** Which torn edge and which wrinkles, from /public/wall/how. */
  tear: 1 | 2 | 3 | 4;
  wear: "a" | "b";
  ink: string;
  dots: string;
  className?: string;
  children: ReactNode;
}) {
  const tall = tear % 2 === 1 ? "tall1" : "tall2";
  const paper = {
    "--tall-sheet": texture(`${tall}-sheet`),
    "--tall-ink": texture(`${tall}-ink`),
    "--wide-sheet": texture(`wide${tear}-sheet`),
    "--wide-ink": texture(`wide${tear}-ink`),
  } as CSSProperties;

  return (
    <div className="pasted @container" style={paper}>
      <div className="torn relative bg-[#f4f3ee] mask-(image:--tall-sheet) sm:mask-(image:--wide-sheet)">
        <div className={`torn relative overflow-hidden mask-(image:--tall-ink) sm:mask-(image:--wide-ink) ${ink}`}>
          <div aria-hidden className={`halftone absolute inset-0 ${dots}`} />
          <div aria-hidden className="absolute inset-0 bg-size-[100%_100%] opacity-60" style={{ backgroundImage: texture(`wide-${wear}-worn`) }} />
          <div className={`relative ${className}`}>{children}</div>
        </div>
        <div aria-hidden className="pointer-events-none absolute inset-0 bg-size-[100%_100%] opacity-50 mix-blend-hard-light" style={{ backgroundImage: texture(`wide-${wear}-creases`) }} />
      </div>
    </div>
  );
}
