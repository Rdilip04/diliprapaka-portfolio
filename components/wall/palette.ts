export type Rgb = readonly [number, number, number];

/** The light on the wall at one point in the day. */
export interface Hour {
  name: string;
  /** The wall out of the sun. Text has to be readable on this… */
  shade: Rgb;
  /** …and on the wall in full sun. */
  sun: Rgb;
  /** How far the window pattern shows, 0 to 1. Lower where there is more to read. */
  strength: number;
  /** How far the light leans. The lower the sun, the longer the slant. */
  slant: number;
}

const hex = (h: string): Rgb => [
  parseInt(h.slice(0, 2), 16),
  parseInt(h.slice(2, 4), 16),
  parseInt(h.slice(4, 6), 16),
];

/** Morning at the top of the page, evening at the bottom. */
export const DAY: readonly Hour[] = [
  { name: "Morning", shade: hex("b3c1e8"), sun: hex("fff3dc"), strength: 1, slant: 0.42 },
  { name: "Midday", shade: hex("c8d3ee"), sun: hex("fffdf6"), strength: 0.75, slant: 0.24 },
  { name: "Afternoon", shade: hex("d2c8ec"), sun: hex("ffe7c6"), strength: 0.7, slant: 0.62 },
  { name: "Evening", shade: hex("e9beb9"), sun: hex("ffd9a4"), strength: 0.85, slant: 0.95 },
];

/** The same wall at night, for the dark theme. One blue all the way down, a little dimmer each hour. */
export const NIGHT: readonly Hour[] = DAY.map((h, i) => ({
  ...h,
  shade: hex(["0f1736", "0e1532", "0e1430", "0d132c"][i]),
  sun: hex(["2a3f82", "283b7b", "263874", "24346c"][i]),
}));

const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const mix = (a: Rgb, b: Rgb, t: number): Rgb => [lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t)];

/** The light between two named hours. `at` runs from 0 to the last hour. */
export function lightAt(hours: readonly Hour[], at: number): Hour {
  const t = Math.min(Math.max(at, 0), hours.length - 1);
  const i = Math.min(Math.floor(t), hours.length - 2);
  const [a, b, k] = [hours[i], hours[i + 1], t - i];
  return {
    name: hours[Math.round(t)].name,
    shade: mix(a.shade, b.shade, k),
    sun: mix(a.sun, b.sun, k),
    strength: lerp(a.strength, b.strength, k),
    slant: lerp(a.slant, b.slant, k),
  };
}
