import type { Transition } from "framer-motion";

export const ease: [number, number, number, number] = [0.22, 1, 0.36, 1];
export const spring: Transition = { type: "spring", stiffness: 260, damping: 24 };
