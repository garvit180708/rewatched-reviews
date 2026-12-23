"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { ChevronLeft, ChevronRight, Pause, Play } from "lucide-react";
import { posterUrl, type GridMovie } from "@/lib/trakt";

const VISIBLE = 3; // posters shown on each side

/** 3D cover flow of trending films, lit by the front poster's own colour. */
export default function HeroCarousel({ movies }: { movies: GridMovie[] }) {
  const router = useRouter();
  const reduced = useReducedMotion();
  const [active, setActive] = useState(0);
  const [playing, setPlaying] = useState(true);
  const [held, setHeld] = useState(false); // hovered, focused or dragging
  const panned = useRef(false);
  const n = movies.length;
  const go = (dir: number) => setActive((a) => (a + dir + n) % n);

  useEffect(() => {
    if (!playing || held || reduced || n < 2) return;
    const t = setInterval(() => !document.hidden && setActive((a) => (a + 1) % n), 3000);
    return () => clearInterval(t);
  }, [playing, held, reduced, n]);

  if (n === 0) return null;
  const front = movies[active];
  const light = front.tint ?? "#B81D24";

  return (
    <div
      role="group"
      aria-roledescription="carousel"
      aria-label="Trending films"
      onPointerEnter={() => setHeld(true)}
      onPointerLeave={() => setHeld(false)}
      onFocus={() => setHeld(true)}
      onBlur={() => setHeld(false)}
      onKeyDown={(e) => {
        if (e.key === "ArrowLeft") go(-1);
        if (e.key === "ArrowRight") go(1);
      }}
      className="relative"
    >
      <div aria-hidden className="pointer-events-none absolute inset-0 -z-10 overflow-x-clip">
        <div
          className="absolute left-1/2 top-0 h-[420px] w-[900px] max-w-[130vw] -translate-x-1/2 rounded-full opacity-30 blur-[110px] transition-colors duration-1000"
          style={{ backgroundColor: light }}
        />
      </div>

      <motion.div
        onPanStart={() => (panned.current = true)}
        onPanEnd={(_, info) => {
          if (Math.abs(info.offset.x) > 40) go(info.offset.x < 0 ? 1 : -1);
          setTimeout(() => (panned.current = false), 0); // the click fires right after the pan
        }}
        className="relative mx-auto h-[300px] touch-pan-y select-none overflow-x-clip [perspective:1200px] sm:h-[390px]"
      >
        {movies.map((m, i) => {
          let d = i - active;
          if (d > n / 2) d -= n;
          if (d < -n / 2) d += n;
          const side = Math.sign(d);
          const dist = Math.abs(d);
          const shown = dist <= VISIBLE;
          return (
            <motion.button
              key={m.imdbId}
              type="button"
              tabIndex={d === 0 ? 0 : -1}
              aria-hidden={d !== 0}
              aria-label={`Open ${m.title}`}
              onClick={() => {
                if (panned.current) return;
                if (d === 0) router.push(`/movie/${m.imdbId}`);
                else setActive(i);
              }}
              initial={false}
              animate={{
                x: `${side * (dist === 0 ? 0 : 38 + dist * 46)}%`,
                rotateY: side * -48,
                z: dist === 0 ? 90 : -90 * dist,
                opacity: shown ? 1 : 0,
                filter: `brightness(${1 - Math.min(dist, 3) * 0.24})`,
              }}
              transition={reduced ? { duration: 0 } : { type: "spring", stiffness: 130, damping: 21 }}
              style={{ zIndex: 20 - dist, pointerEvents: shown ? "auto" : "none" }}
              className="absolute inset-y-4 left-1/2 -ml-[88px] w-[176px] rounded-xl sm:-ml-[118px] sm:w-[236px]"
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={posterUrl(m.poster)}
                alt=""
                draggable={false}
                className="aspect-[2/3] w-full rounded-xl object-cover shadow-[0_0_0_1px_rgb(255_255_255/0.1),0_30px_60px_-20px_rgb(0_0_0/0.9)] [-webkit-box-reflect:below_6px_linear-gradient(transparent_78%,rgb(255_255_255/0.16))]"
              />
            </motion.button>
          );
        })}
      </motion.div>

      <div className="relative z-10 mt-6 flex items-center justify-center gap-4 px-4">
        <button type="button" onClick={() => go(-1)} aria-label="Previous film" className="flex h-11 w-11 items-center justify-center rounded-full border border-line-strong text-bone transition-colors hover:bg-curtain">
          <ChevronLeft size={20} />
        </button>
        <div className="h-12 w-56 text-center sm:w-80">
          <AnimatePresence mode="wait" initial={false}>
            <motion.div
              key={front.imdbId}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.16 }}
            >
              <p className="truncate font-semibold text-bone">{front.title}</p>
              <p className="text-sm tabular-nums text-smoke">
                {front.watchers ? `${front.watchers.toLocaleString("en-US")} watching on Trakt now` : front.year}
              </p>
            </motion.div>
          </AnimatePresence>
        </div>
        <button type="button" onClick={() => go(1)} aria-label="Next film" className="flex h-11 w-11 items-center justify-center rounded-full border border-line-strong text-bone transition-colors hover:bg-curtain">
          <ChevronRight size={20} />
        </button>
        {!reduced && (
          <button type="button" onClick={() => setPlaying((p) => !p)} aria-label={playing ? "Pause slideshow" : "Play slideshow"} className="hidden h-11 w-11 items-center justify-center rounded-full text-smoke transition-colors hover:text-bone sm:flex">
            {playing ? <Pause size={16} /> : <Play size={16} />}
          </button>
        )}
      </div>
    </div>
  );
}
