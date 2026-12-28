"use client";

import { useEffect, useState, useTransition } from "react";
import Image from "next/image";
import { Nav } from "@/components/nav/nav";
import { Wall } from "@/components/wall/wall";
import { EMAIL } from "@/lib/contact";
import { loadAgain } from "@/lib/fresh-start";

const link =
  "inline-flex min-h-11 items-center underline decoration-ink/40 decoration-2 underline-offset-[0.25em] transition-[text-decoration-color,translate] duration-150 hover:decoration-ink active:translate-y-0.5";

/** Shown in place of any page that breaks. */
export default function PageError({ unstable_retry }: { unstable_retry: () => void }) {
  const [trying, start] = useTransition();
  // Nothing is broken if a file is only missing because the site was updated.
  const [reloading, setReloading] = useState(() => typeof window !== "undefined" && Boolean(window.fileMissing));
  useEffect(() => {
    if (reloading) loadAgain().then(setReloading);
  }, [reloading]);
  return (
    <>
      <Wall />
      <Nav />
      {!reloading && <main id="main" className="crumpled gutter grid min-h-svh content-center items-center gap-x-12 gap-y-4 overflow-x-clip pb-12 pt-20 text-ink lg:grid-cols-[7fr_5fr]">
        <Image
          src="/wall/how/ball-poster.webp"
          alt=""
          width={704}
          height={718}
          sizes="(min-width: 1024px) 38vw, 60vw"
          loading="eager"
          className="crumpled-ball h-auto w-[min(60vw,34svh)] lg:order-last lg:w-full lg:max-w-[36rem] lg:justify-self-end"
        />
        <div role="alert">
          <h1 className="painted -ml-[0.03em] pb-[0.1em] font-poster text-poster font-bold leading-[0.92]">
            This one got crumpled.
          </h1>
          <p className="mt-5 max-w-[26em] text-pretty text-lead leading-normal">
            Something went wrong and this page didn’t open. If trying again doesn’t fix it, email me and I’ll send you my work.
          </p>
          <div className="mt-7 flex flex-wrap items-center gap-x-8 gap-y-3 text-base font-medium">
            <button
              type="button"
              disabled={trying}
              onClick={() => start(() => unstable_retry())}
              className="inline-flex min-h-12 min-w-36 items-center justify-center rounded-full bg-ink px-7 text-paper transition-[scale,background-color] duration-150 hover:bg-cobalt-ink active:scale-[0.97]"
            >
              {trying ? "Trying again" : "Try again"}
            </button>
            {/* A full load on purpose: after a crash, a fresh start is the safer way home. */}
            {/* eslint-disable-next-line @next/next/no-html-link-for-pages */}
            <a href="/" className={link}>Go to the homepage</a>
            <a href={`mailto:${EMAIL}`} className={link}>{EMAIL}</a>
          </div>
        </div>
      </main>}
    </>
  );
}
