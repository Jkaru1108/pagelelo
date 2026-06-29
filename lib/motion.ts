import type { Transition, Variants } from "framer-motion";
import type { ScreenId } from "./types";

export const SCREEN_ORDER: ScreenId[] = [
  "landing",
  "size",
  "theme",
  "editor",
  "export",
];

export const EASE = [0.22, 1, 0.36, 1] as const;

export const screenTransition: Transition = {
  duration: 0.5,
  ease: EASE,
};

/** Direction-aware fade + slide + subtle scale for full-screen transitions. */
export const screenVariants: Variants = {
  initial: (dir: number) => ({
    opacity: 0,
    scale: 0.985,
    x: dir >= 0 ? 40 : -40,
  }),
  animate: { opacity: 1, scale: 1, x: 0 },
  exit: (dir: number) => ({
    opacity: 0,
    scale: 0.985,
    x: dir >= 0 ? -40 : 40,
  }),
};

/** Staggered children entrance used inside onboarding screens. */
export const stagger: Variants = {
  animate: { transition: { staggerChildren: 0.06, delayChildren: 0.05 } },
};

export const riseItem: Variants = {
  initial: { opacity: 0, y: 16 },
  animate: { opacity: 1, y: 0, transition: { duration: 0.5, ease: EASE } },
};
