import type { PaperSize } from "./paper-scene";
import type { Order, Reply } from "./paper.worker";

/** A poster's sheet of paper. It is drawn in a worker, so the page never waits for it. */
export interface Paper {
  /** Moves to `to` (0 flat, 1 ball) and settles there. */
  crumple: (to: number, seconds: number) => Promise<void>;
  /** Leans the ball towards a point, each from -1 to 1. */
  lean: (x: number, y: number) => void;
  dispose: () => void;
}

let worker: Worker | undefined;
let count = 0;
const waiting = new Map<number, { done: () => void; fail: (why: Error) => void }>();

function start() {
  worker = new Worker(new URL("./paper.worker.ts", import.meta.url), { type: "module" });
  worker.onmessage = ({ data }: MessageEvent<Reply>) => {
    const asked = waiting.get(data.sheet);
    waiting.delete(data.sheet);
    if (data.failed) asked?.fail(new Error("no paper"));
    else asked?.done();
  };
  worker.onerror = () => {
    waiting.forEach(({ fail }) => fail(new Error("no worker")));
    waiting.clear();
  };
  return worker;
}

export async function mountPaper(
  canvas: HTMLCanvasElement,
  { slug, turn }: { slug: string; turn: readonly [number, number, number] },
): Promise<Paper> {
  const sheet = ++count;
  const at = worker ?? start();
  const send = (order: Order, moved: Transferable[] = []) => at.postMessage(order, moved);
  const ask = (order: Order, moved?: Transferable[]) =>
    new Promise<void>((done, fail) => {
      waiting.set(sheet, { done, fail });
      send(order, moved);
    });
  const size = (): PaperSize => ({ width: canvas.clientWidth, height: canvas.clientHeight, ratio: Math.min(window.devicePixelRatio, 2) });
  const from = (path: string) => new URL(path, window.location.origin).href;

  const surface = canvas.transferControlToOffscreen();
  await ask({ type: "mount", sheet, canvas: surface, print: from(`/work/${slug}.webp`), crumple: from("/work/crumple.bin"), turn, size: size() }, [surface]);
  const resized = new ResizeObserver(() => send({ type: "size", sheet, size: size() }));
  resized.observe(canvas);

  return {
    crumple: (to, seconds) => ask({ type: "crumple", sheet, to, seconds }),
    lean: (x, y) => send({ type: "lean", sheet, x, y }),
    dispose: () => {
      resized.disconnect();
      send({ type: "dispose", sheet });
    },
  };
}
