"use client";

import { useEffect, useRef, useState } from "react";
import { usePrefersReducedMotion } from "@/lib/use-media";

const button =
  "min-h-12 rounded-lg bg-[#2f2be6] px-5 text-base font-semibold text-[#f4f3ee] transition-[scale,background-color] duration-150 hover:bg-[#2521b0] active:scale-[0.98] lg:min-h-14 lg:px-6 lg:text-lg";

/* Plays muted on its own while it is mostly on screen, with pause and sound
   always visible. Under Reduce Motion it waits on the still until asked. */
export function Film() {
  const ref = useRef<HTMLVideoElement>(null);
  const paused = useRef(false);
  const still = usePrefersReducedMotion();
  const [playing, setPlaying] = useState(false);
  const [muted, setMuted] = useState(true);

  useEffect(() => {
    const video = ref.current;
    if (!video || still) return;
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.intersectionRatio > 0.5 && !paused.current) video.play().catch(() => {});
      else if (entry.intersectionRatio < 0.2) video.pause();
    }, { threshold: [0, 0.2, 0.5, 1] });
    observer.observe(video);
    return () => observer.disconnect();
  }, [still]);

  const toggle = () => {
    const video = ref.current;
    if (!video) return;
    paused.current = !video.paused;
    if (video.paused) video.play().catch(() => {});
    else video.pause();
  };

  const toggleSound = () => {
    const video = ref.current;
    if (!video) return;
    video.muted = !video.muted;
    setMuted(video.muted);
    if (!video.muted && video.paused) toggle();
  };

  return (
    <figure>
      <video
        ref={ref}
        playsInline
        muted
        loop
        preload="metadata"
        poster="/quietly/film-poster.webp"
        aria-label="The Quietly film, 60 seconds, with a voice-over and captions"
        onPlay={() => setPlaying(true)}
        onPause={() => setPlaying(false)}
        className="hung aspect-video w-full rounded-lg bg-[#0e1714]"
      >
        <source src="/quietly/film.mp4" type="video/mp4" />
      </video>
      <figcaption className="mt-6 flex flex-wrap items-center gap-x-8 gap-y-5">
        <span className="flex gap-3">
          <button type="button" onClick={toggle} className={button}>{playing ? "Pause" : "Play"}<span className="sr-only"> the film</span></button>
          <button type="button" onClick={toggleSound} className={button}>{muted ? "Sound on" : "Sound off"}</button>
        </span>
        <span className="text-pretty text-base leading-snug text-ink lg:text-lg lg:leading-snug">One minute. The voice is AI, and the captions match it word for word.</span>
      </figcaption>
    </figure>
  );
}
