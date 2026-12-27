// The visitor can take hold of the sun (the slider in "How I work"). While they
// hold it, it wins over the scroll position. Kept outside React: the wall reads
// it once a frame and nothing needs to re-render.
let held: number | null = null;

export const holdSun = (at: number) => {
  held = at;
};
export const releaseSun = () => {
  held = null;
};
export const heldSun = () => held;
