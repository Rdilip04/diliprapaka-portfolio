"use client";

import { useRef, useState, type ReactNode } from "react";
import { flushSync } from "react-dom";
import Image from "next/image";
import { holdScrollbar, morph } from "@/components/practice/morph";
import { usePrefersReducedMotion } from "@/lib/use-media";

/** A picture that opens as large as the screen allows. Wide ones open wider than a phone, and scroll sideways. */
export function Enlarge({ src, alt, width, height, corners = "", className = "", children }: {
  src: string;
  alt: string;
  /** The file's own size: it is never stretched past it. */
  width: number;
  height: number;
  corners?: string;
  className?: string;
  /** The picture as it sits on the page. */
  children: ReactNode;
}) {
  const small = useRef<HTMLSpanElement>(null);
  const dialog = useRef<HTMLDialogElement>(null);
  const large = useRef<HTMLImageElement>(null);
  // What the page has already loaded, to look at until the sharper one arrives.
  const [standIn, setStandIn] = useState<string>();
  const still = usePrefersReducedMotion();
  const ratio = width / height;
  const room = ratio > 1 ? "max(92vw, 45rem)" : "92vw";

  const open = () => {
    if (!small.current || !dialog.current || dialog.current.open) return;
    const loaded = small.current.querySelector("img")?.currentSrc ?? "";
    flushSync(() => setStandIn(loaded));
    if (!large.current) return;
    holdScrollbar();
    morph(small.current, large.current, () => dialog.current?.showModal(), still);
  };
  const close = () => {
    if (!small.current || !large.current || !dialog.current?.open) return;
    morph(large.current, small.current, () => dialog.current?.close(), still);
  };

  return (
    <>
      <button
        type="button"
        data-tag="Enlarge"
        aria-haspopup="dialog"
        aria-label={`Enlarge: ${alt}`}
        onClick={open}
        className={`relative block cursor-pointer transition-[scale] duration-150 active:scale-[0.98] ${corners} ${className}`}
      >
        <span ref={small} className={`relative block h-full w-full overflow-hidden ${corners}`}>{children}</span>
        <span aria-hidden className="absolute -bottom-2 -right-2 hidden h-8 w-8 place-items-center rounded-full bg-[#2f2be6] pointer-coarse:grid">
          <svg viewBox="0 0 24 24" className="h-4 w-4 fill-none stroke-[#f4f3ee] stroke-3" strokeLinecap="round">
            <path d="M12 5v14M5 12h14" />
          </svg>
        </span>
      </button>
      {/* A press anywhere closes it, the Close button's included. */}
      <dialog
        ref={dialog}
        aria-label="Enlarged picture"
        onCancel={(e) => {
          e.preventDefault();
          close();
        }}
        onClick={close}
        className="enlarged fixed inset-0 m-0 h-full max-h-none w-full max-w-none overflow-auto bg-transparent open:flex"
      >
        <button type="button" className="fixed right-4 top-4 z-10 min-h-12 rounded-full bg-[#0b0d12] px-6 text-base font-medium text-[#f2f4f8] outline-[#f4f3ee]! transition-[scale] duration-150 active:scale-[0.97]">
          Close
        </button>
        {standIn !== undefined && (
          <div className="m-auto shrink-0 px-[4vw] pb-6 pt-20">
            <Image
              ref={large}
              src={src}
              alt={alt}
              width={width}
              height={height}
              loading="eager"
              sizes={ratio > 1 ? "(min-width: 64rem) 60rem, 45rem" : "(min-width: 64rem) 30rem, 92vw"}
              className={`h-auto max-w-none bg-cover bg-top ${corners}`}
              style={{ width: `min(${room}, ${width}px, calc((100svh - 6.5rem) * ${ratio.toFixed(4)}))`, backgroundImage: standIn && `url("${standIn}")` }}
            />
          </div>
        )}
      </dialog>
    </>
  );
}
