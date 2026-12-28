const VALUES = 4; // x, y, z and how much light reaches the point

/** A sheet of paper being crumpled, from flat (first frame) to ball (last). */
export interface Crumple {
  points: number;
  /** Three points to a facet. */
  facets: Uint16Array;
  frames: Float32Array[];
  /** How far the ball reaches from its middle, for a sheet 1 wide. */
  radius: number;
}

/**
 * Unpacks /work/crumple.bin, a recorded simulation. Four numbers come first
 * (points, facets, frames, radius), then the facets, then every value as its
 * step from the frame before.
 */
export function unpack(bytes: ArrayBuffer): Crumple {
  const data = new Int16Array(bytes);
  const [points, count, length, radius] = data;
  const start = 4 + count * 3;
  const running = new Int32Array(points * VALUES);
  const frames = Array.from({ length }, (_, f) => {
    const frame = new Float32Array(points * VALUES);
    for (let i = 0; i < running.length; i++) {
      running[i] += data[start + f * running.length + i];
      const v = Math.floor(i / points);
      frame[(i % points) * VALUES + v] = v < 3 ? (running[i] / 4095 - 0.5) * 1.2 : running[i] / 4095;
    }
    return frame;
  });
  return { points, facets: Uint16Array.from(data.subarray(4, start)), frames, radius: radius / 10000 };
}

let loading: Promise<Crumple> | undefined;

/** One recording serves all three posters. */
export function loadCrumple(url: string) {
  loading ??= (async () => {
    const response = await fetch(url);
    if (!response.ok || !response.body) throw new Error("no crumple recording");
    return unpack(await new Response(response.body.pipeThrough(new DecompressionStream("gzip"))).arrayBuffer());
  })();
  loading.catch(() => (loading = undefined));
  return loading;
}

/**
 * Writes the sheet at `at` (0 flat, 1 ball) into the two arrays. The recording
 * has few frames, so each point follows a curve through them (Catmull-Rom).
 * Straight lines would jerk at every frame.
 */
export function pose({ frames, points }: Crumple, at: number, position: Float32Array, light: Float32Array) {
  const last = frames.length - 1;
  const t = Math.min(Math.max(at, 0), 1) * last;
  const i = Math.min(Math.floor(t), last - 1);
  const k = t - i;
  const [a, b, c, d] = [frames[Math.max(i - 1, 0)], frames[i], frames[i + 1], frames[Math.min(i + 2, last)]];
  const wa = (-k + 2 * k ** 2 - k ** 3) / 2;
  const wb = (2 - 5 * k ** 2 + 3 * k ** 3) / 2;
  const wc = (k + 4 * k ** 2 - 3 * k ** 3) / 2;
  const wd = (k ** 3 - k ** 2) / 2;
  for (let p = 0; p < points; p++) {
    const from = p * VALUES;
    const lit = b[from + 3] + (c[from + 3] - b[from + 3]) * k;
    for (let v = 0; v < 3; v++) {
      const n = from + v;
      position[p * 3 + v] = a[n] * wa + b[n] * wb + c[n] * wc + d[n] * wd;
      light[p * 3 + v] = lit;
    }
  }
}
