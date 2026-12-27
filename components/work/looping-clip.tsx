"use client";

import { useEffect, useRef } from "react";
import { usePrefersReducedMotion } from "@/lib/use-media";

/** A short silent loop that only runs while it is on screen. */
export function LoopingClip({ src, poster, label, className }: { src: string; poster: string; label: string; className: string }) {
  const ref = useRef<HTMLVideoElement>(null);
  const still = usePrefersReducedMotion();

  useEffect(() => {
    const video = ref.current;
    if (!video || still) return;
    const observer = new IntersectionObserver((entries) => {
      if (entries.at(-1)?.isIntersecting) video.play().catch(() => {});
      else video.pause();
    }, { threshold: 0.25 });
    observer.observe(video);
    return () => observer.disconnect();
  }, [still]);

  return (
    <video ref={ref} muted loop playsInline preload="none" poster={poster} aria-label={label} className={className}>
      <source src={src} type="video/mp4" />
    </video>
  );
}
