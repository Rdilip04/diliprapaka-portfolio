import { mountPaper, type PaperScene, type PaperSize } from "./paper-scene";

/** What the page can ask for. Each poster has its own `sheet` number. */
export type Order = { sheet: number } & (
  | { type: "mount"; canvas: OffscreenCanvas; print: string; crumple: string; turn: readonly [number, number, number]; size: PaperSize }
  | { type: "size"; size: PaperSize }
  | { type: "crumple"; to: number; seconds: number }
  | { type: "lean"; x: number; y: number }
  | { type: "dispose" }
);
/** Sent when a sheet is mounted, or has finished moving. */
export interface Reply {
  sheet: number;
  failed?: boolean;
}

const sheets = new Map<number, PaperScene>();
const reply = (message: Reply) => postMessage(message);

addEventListener("message", async ({ data }: MessageEvent<Order>) => {
  const { sheet } = data;
  if (data.type === "mount") {
    try {
      sheets.set(sheet, await mountPaper(data.canvas, data));
      reply({ sheet });
    } catch {
      reply({ sheet, failed: true });
    }
    return;
  }
  const scene = sheets.get(sheet);
  if (!scene) return;
  if (data.type === "size") scene.size(data.size);
  if (data.type === "lean") scene.lean(data.x, data.y);
  if (data.type === "crumple") {
    await scene.crumple(data.to, data.seconds);
    reply({ sheet });
  }
  if (data.type === "dispose") {
    scene.dispose();
    sheets.delete(sheet);
  }
});
