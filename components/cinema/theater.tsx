"use client";

import { createContext, useCallback, useContext, useMemo, useState } from "react";
import { motion, type Variants } from "framer-motion";
import { ease } from "./motion";

type Theater = { isTheaterMode: boolean; toggle: () => void };
const TheaterContext = createContext<Theater | null>(null);

export function useTheater() {
  const ctx = useContext(TheaterContext);
  if (!ctx) throw new Error("useTheater must be used inside <TheaterProvider>");
  return ctx;
}

export function TheaterProvider({ children }: { children: React.ReactNode }) {
  const [isTheaterMode, setTheater] = useState(false);
  const toggle = useCallback(() => setTheater((v) => !v), []);
  const value = useMemo(() => ({ isTheaterMode, toggle }), [isTheaterMode, toggle]);

  return (
    <TheaterContext.Provider value={value}>
      <div data-theater={isTheaterMode} className="cinema-root relative min-h-screen bg-obsidian text-bone">
        <ProjectorBeam />
        <div className="relative z-10">{children}</div>
      </div>
    </TheaterContext.Provider>
  );
}

/* Bulbs glow softly by default and blaze (bigger halo) when the cord is pulled. */
const core: Variants = {
  soft: (i: number) => ({
    opacity: [0.5, 0.42, 0.55, 0.46, 0.5],
    transition: { duration: 2.4 + (i % 5) * 0.45, repeat: Infinity, ease: "easeInOut" },
  }),
  bright: (i: number) => ({
    opacity: [0.5, 1, 0.75, 1, 0.9, 1],
    transition: { duration: 1, delay: i * 0.03, times: [0, 0.2, 0.4, 0.6, 0.8, 1] },
  }),
};
const halo: Variants = {
  soft: (i: number) => ({
    opacity: [0.3, 0.22, 0.34, 0.26, 0.3],
    scale: 1,
    transition: { duration: 2.4 + (i % 5) * 0.45, repeat: Infinity, ease: "easeInOut" },
  }),
  bright: (i: number) => ({
    opacity: [0.3, 1, 0.7, 1, 0.9, 1],
    scale: [1, 1.5, 1.2, 1.6, 1.5, 1.6],
    transition: { duration: 1, delay: i * 0.03, times: [0, 0.2, 0.4, 0.6, 0.8, 1] },
  }),
};

export function MarqueeLights({ count = 24, className = "" }: { count?: number; className?: string }) {
  const { isTheaterMode } = useTheater();
  return (
    <motion.div
      aria-hidden
      animate={isTheaterMode ? "bright" : "soft"}
      className={`pointer-events-none flex items-center justify-between ${className}`}
    >
      {Array.from({ length: count }, (_, i) => (
        <span key={i} className="relative block h-2 w-2 rounded-full bg-[#3a2508]">
          <motion.span custom={i} variants={core} className="absolute inset-0 rounded-full bg-marquee" />
          <motion.span
            custom={i}
            variants={halo}
            className="absolute -inset-3 rounded-full bg-[radial-gradient(circle,rgba(245,158,11,.45),transparent_70%)]"
          />
        </span>
      ))}
    </motion.div>
  );
}

const MOTES = Array.from({ length: 12 }, (_, i) => ({
  left: 40 + ((i * 37) % 22),
  top: 12 + ((i * 53) % 60),
  size: 1 + (i % 3),
  dur: 6 + (i % 4) * 2,
  delay: i * 0.6,
}));

/* Vignette + conic projector cone from the top center of the screen. */
export function ProjectorBeam() {
  const { isTheaterMode } = useTheater();
  return (
    <>
      <motion.div
        aria-hidden
        initial={false}
        animate={{ opacity: isTheaterMode ? 1 : 0 }}
        transition={{ duration: 0.9 }}
        className="pointer-events-none fixed inset-0 z-0 bg-[radial-gradient(ellipse_at_50%_0%,rgba(245,158,11,.18),transparent_55%),radial-gradient(ellipse_at_50%_0%,transparent_40%,rgba(0,0,0,.4)_100%)]"
      />
      <motion.div
        aria-hidden
        initial={false}
        animate={isTheaterMode ? { opacity: [0, 0.8, 0.3, 1, 0.85, 1], scaleY: 1 } : { opacity: 0, scaleY: 0.7 }}
        transition={{ duration: isTheaterMode ? 1.1 : 0.5, ease }}
        style={{ transformOrigin: "50% 0%" }}
        className="pointer-events-none fixed inset-x-0 top-0 z-0 h-[90vh]"
      >
        <motion.div
          className="beam-core h-full w-full"
          animate={{ opacity: [0.9, 1, 0.93] }}
          transition={{ duration: 3, repeat: Infinity, repeatType: "mirror" }}
        />
        {isTheaterMode &&
          MOTES.map((m, i) => (
            <motion.span
              key={i}
              className="absolute rounded-full bg-cream"
              style={{ left: `${m.left}%`, top: `${m.top}%`, width: m.size, height: m.size }}
              animate={{ y: [0, -70], opacity: [0, 0.7, 0] }}
              transition={{ duration: m.dur, repeat: Infinity, delay: m.delay, ease: "linear" }}
            />
          ))}
      </motion.div>
    </>
  );
}
