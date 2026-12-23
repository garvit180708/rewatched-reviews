"use client";

import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import Link from "next/link";
import { ChevronLeft, ChevronRight } from "lucide-react";
import PosterArt, { type CinemaMovie } from "./PosterArt";
import { spring } from "./motion";

const FRAME = 168; // poster width (px)

export default function FilmStripCarousel({
  movies,
  onSelect,
}: {
  movies: CinemaMovie[];
  onSelect?: (movie: CinemaMovie) => void;
}) {
  const rail = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(Math.min(2, movies.length - 1));

  const frames = () => Array.from(rail.current?.querySelectorAll<HTMLElement>("[data-frame]") ?? []);
  const centerOn = (i: number, smooth = true) => {
    const el = frames()[i];
    if (!el || !rail.current) return;
    rail.current.scrollTo({
      left: el.offsetLeft + el.offsetWidth / 2 - rail.current.clientWidth / 2,
      behavior: smooth ? "smooth" : "auto",
    });
  };

  useEffect(() => {
    const root = rail.current;
    if (!root) return;
    centerOn(active, false);
    // The frame crossing the middle 8% of the rail is the one "in the gate".
    const io = new IntersectionObserver(
      (entries) =>
        entries.forEach((e) => e.isIntersecting && setActive(Number((e.target as HTMLElement).dataset.i))),
      { root, rootMargin: "0px -46% 0px -46%" }
    );
    frames().forEach((f) => io.observe(f));
    return () => io.disconnect();
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const go = (i: number) => {
    const next = Math.max(0, Math.min(movies.length - 1, i));
    centerOn(next);
    onSelect?.(movies[next]);
  };

  return (
    <div>
      <div className="relative">
        <div
          ref={rail}
          tabIndex={0}
          role="group"
          aria-label="Film strip. Use the arrow keys to scroll."
          style={{ paddingInline: `calc(50% - ${FRAME / 2}px)` }}
          className="film-rail relative flex snap-x snap-mandatory gap-4 overflow-x-auto py-10 focus-visible:outline focus-visible:outline-2 focus-visible:outline-marquee"
        >
          {movies.map((m, i) => (
            <motion.button
              key={m.id}
              type="button"
              data-frame
              data-i={i}
              onClick={() => go(i)}
              animate={{ scale: active === i ? 1.08 : 0.9, opacity: active === i ? 1 : 0.55 }}
              transition={spring}
              aria-label={`${m.title}, ${m.year}`}
              style={{ width: FRAME }}
              className="aspect-[2/3] shrink-0 snap-center overflow-hidden rounded-sm"
            >
              <PosterArt movie={m} />
            </motion.button>
          ))}
        </div>

        {/* Projector gate: fixed highlight frame over the centered poster */}
        <div
          aria-hidden
          className="pointer-events-none absolute inset-y-7 left-1/2 w-[200px] -translate-x-1/2 rounded-md border border-marquee/60 bg-[linear-gradient(to_bottom,rgba(254,243,199,.08),transparent)] shadow-[0_0_30px_rgba(245,158,11,.25),inset_0_0_24px_rgba(245,158,11,.12)]"
        />
        {(["left", "right"] as const).map((side) => (
          <button
            key={side}
            type="button"
            aria-label={side === "left" ? "Previous film" : "Next film"}
            onClick={() => go(active + (side === "left" ? -1 : 1))}
            className={`absolute top-1/2 z-10 grid h-10 w-10 -translate-y-1/2 place-items-center rounded-full border border-[color:var(--rw-border)] bg-obsidian/80 text-cream transition-colors hover:bg-elev focus-visible:outline focus-visible:outline-2 focus-visible:outline-marquee ${side === "left" ? "left-2" : "right-2"}`}
          >
            {side === "left" ? <ChevronLeft size={18} /> : <ChevronRight size={18} />}
          </button>
        ))}
      </div>

      <AnimatePresence mode="wait">
        <motion.p
          key={active}
          initial={{ opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
          className="mt-4 text-center font-marquee text-2xl uppercase tracking-wider text-cream"
        >
          {movies[active]?.title}
          <span className="ml-3 font-ticket text-sm tracking-normal text-smoke">{movies[active]?.year}</span>
          {movies[active]?.href && (
            <Link href={movies[active].href!} className="ml-4 font-body text-sm normal-case tracking-normal text-accent-soft hover:underline">
              View film
            </Link>
          )}
        </motion.p>
      </AnimatePresence>
    </div>
  );
}
