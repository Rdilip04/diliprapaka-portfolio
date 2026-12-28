import { afterEach, expect, it, vi } from "vitest";
import type { Aim, Start } from "./wall.worker";

afterEach(() => vi.unstubAllGlobals());

/** A stand-in graphics card, whose shaders are only built when the test says so. */
function slowCard() {
  const card = { built: false, askedTooSoon: false, hours: [] as number[] };
  const COMPLETION = 1;
  const known: Record<string, unknown> = {
    LINK_STATUS: 2,
    getExtension: () => ({ COMPLETION_STATUS_KHR: COMPLETION }),
    isContextLost: () => false,
    getUniformLocation: (_: unknown, name: string) => name,
    uniform1f: (name: string, value: number) => name === "u_at" && card.hours.push(value),
    getProgramParameter: (_: unknown, question: number) => {
      if (question === COMPLETION) return card.built;
      card.askedTooSoon ||= !card.built;
      return true;
    },
  };
  const gl = new Proxy(known, { get: (it, key: string) => (key in it ? it[key] : () => ({})) });
  const canvas = { width: 0, height: 0, getContext: () => gl } as unknown as OffscreenCanvas;
  return { card, canvas };
}

it("waits for the graphics card, then lights the wall where the reader has got to", async () => {
  const lit = vi.fn();
  vi.stubGlobal("postMessage", lit);
  await import("./wall.worker");
  const { card, canvas } = slowCard();
  const send = (data: Start | Aim) => window.dispatchEvent(new MessageEvent("message", { data }));
  const aim: Aim = { hour: 0, dark: false, width: 10, height: 10 };

  send({ canvas, still: true, aim });
  send({ ...aim, hour: 2 });
  await new Promise((later) => setTimeout(later, 60));
  expect(card.askedTooSoon).toBe(false);
  expect(lit).not.toHaveBeenCalled();

  card.built = true;
  await vi.waitFor(() => expect(lit).toHaveBeenCalledWith("lit"));
  expect(card.askedTooSoon).toBe(false);
  expect(card.hours.at(-1)).toBe(2);
});
