import { scroll } from "motion";
import { heldSun } from "./sun";
import type { Aim, Start } from "./wall.worker";

const SCALE = 0.5;

/** Which hour the reader is at: each `[data-hour]` section is its hour when centred. */
function hourFromScroll(sections: { at: number; centre: number }[], middle: number) {
  if (sections.length === 0) return 0;
  if (middle <= sections[0].centre) return sections[0].at;
  for (let i = 1; i < sections.length; i++) {
    const [a, b] = [sections[i - 1], sections[i]];
    if (middle <= b.centre) return a.at + ((b.at - a.at) * (middle - a.centre)) / (b.centre - a.centre);
  }
  return sections[sections.length - 1].at;
}

/**
 * Lights the wall for as long as it is mounted, and returns a clean-up. The light
 * is drawn in a worker: getting WebGL ready made the page wait a third of a second.
 * The canvas is made here because one can only be handed to a worker once.
 */
export function mountWallLight(host: HTMLElement, still: boolean) {
  if (!("transferControlToOffscreen" in HTMLCanvasElement.prototype)) return;
  const canvas = document.createElement("canvas");
  canvas.className = "block h-full w-full opacity-0";
  host.append(canvas);

  let sections: { at: number; centre: number }[] = [];
  const measure = () => {
    sections = [...document.querySelectorAll<HTMLElement>("[data-hour]")].map((el) => {
      const r = el.getBoundingClientRect();
      return { at: Number(el.dataset.hour), centre: r.top + window.scrollY + r.height / 2 };
    });
  };
  const aim = (): Aim => ({
    hour: heldSun() ?? hourFromScroll(sections, window.scrollY + window.innerHeight / 2),
    dark: document.documentElement.classList.contains("dark"),
    width: Math.max(1, Math.round(canvas.clientWidth * SCALE)),
    height: Math.max(1, Math.round(canvas.clientHeight * SCALE)),
  });

  measure();
  const worker = new Worker(new URL("./wall.worker.ts", import.meta.url), { type: "module" });
  worker.onmessage = () => {
    canvas.classList.remove("opacity-0");
    if (!still) canvas.animate({ opacity: [0, 1] }, { duration: 500, easing: "ease-out" });
  };
  const surface = canvas.transferControlToOffscreen();
  worker.postMessage({ canvas: surface, still, aim: aim() } satisfies Start, [surface]);

  const send = () => worker.postMessage(aim());
  const resized = new ResizeObserver(() => {
    measure();
    send();
  });
  resized.observe(canvas);
  resized.observe(document.body);
  const themed = new MutationObserver(send);
  themed.observe(document.documentElement, { attributes: true, attributeFilter: ["class"] });
  const stopScroll = scroll(send);
  window.addEventListener("input", send);

  return () => {
    worker.terminate();
    resized.disconnect();
    themed.disconnect();
    stopScroll();
    window.removeEventListener("input", send);
    canvas.remove();
  };
}
