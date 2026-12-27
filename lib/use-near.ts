import type { RefObject } from "react";
import { useInView } from "motion/react";

/** True once an element is within a screen of being seen. Until then give it `far`, and its paper is not downloaded. */
export const useNear = (ref: RefObject<HTMLElement | null>) => useInView(ref, { once: true, margin: "100% 0px" });
