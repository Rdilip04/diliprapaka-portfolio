import { describe, expect, it } from "vitest";
import { pose, type Crumple } from "./crumple";

// One point, moving along x through four recorded frames.
const sheet: Crumple = {
  points: 1,
  facets: new Uint16Array(),
  radius: 1,
  frames: [0, 1, 4, 9].map((x) => Float32Array.of(x, 0, 0, 1)),
};
const at = (t: number) => {
  const position = new Float32Array(3);
  pose(sheet, t, position, new Float32Array(3));
  return position[0];
};

describe("pose", () => {
  it("passes through every recorded frame", () => {
    [0, 1, 4, 9].forEach((x, i) => expect(at(i / 3)).toBeCloseTo(x, 4));
  });

  it("does not change speed suddenly at a frame", () => {
    const step = 0.001;
    const before = at(1 / 3) - at(1 / 3 - step);
    const after = at(1 / 3 + step) - at(1 / 3);
    expect(after / before).toBeCloseTo(1, 1);
  });

  it("stays on the sheet when asked for more than there is", () => {
    expect(at(-1)).toBeCloseTo(0, 4);
    expect(at(2)).toBeCloseTo(9, 4);
  });
});
