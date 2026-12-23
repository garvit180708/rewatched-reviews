"use client";

import { useState } from "react";
import Link from "next/link";
import { motion, useMotionValue, useSpring, useTransform } from "framer-motion";
import { ArrowRight, RotateCcw, Star } from "lucide-react";
import PosterArt, { type CinemaMovie } from "./PosterArt";

const focus = "focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-marquee";

export default function FlipPosterCard({ movie }: { movie: CinemaMovie }) {
  const [flipped, setFlipped] = useState(false);
  const [hover, setHover] = useState(false);

  // Cursor position (0..1) drives the tilt and the glare.
  const mx = useMotionValue(0.5);
  const my = useMotionValue(0.5);
  const soft = { stiffness: 220, damping: 20 };
  const rotateX = useSpring(useTransform(my, [0, 1], [9, -9]), soft);
  const rotateY = useSpring(useTransform(mx, [0, 1], [-9, 9]), soft);
  const glareX = useTransform(mx, [0, 1], ["-60%", "60%"]);

  const move = (e: React.PointerEvent<HTMLDivElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    mx.set((e.clientX - r.left) / r.width);
    my.set((e.clientY - r.top) / r.height);
  };
  const leave = () => {
    mx.set(0.5);
    my.set(0.5);
    setHover(false);
  };
  const hidden = { backfaceVisibility: "hidden" as const };

  return (
    <div
      className="[perspective:1000px]"
      onPointerMove={move}
      onPointerEnter={() => setHover(true)}
      onPointerLeave={leave}
    >
      <motion.div style={{ rotateX, rotateY, transformStyle: "preserve-3d" }} className="aspect-[2/3] w-full">
        <motion.div
          animate={{ rotateY: flipped ? 180 : 0 }}
          transition={{ type: "spring", stiffness: 120, damping: 16 }}
          style={{ transformStyle: "preserve-3d" }}
          className="relative h-full w-full"
        >
          {/* Front: poster */}
          <div style={hidden} className="poster-frame absolute inset-0 overflow-hidden rounded-xl">
            <PosterArt movie={movie} />
            <motion.div
              aria-hidden
              style={{ x: glareX }}
              animate={{ opacity: hover ? 1 : 0 }}
              className="pointer-events-none absolute -inset-y-1/4 left-0 w-full bg-[linear-gradient(105deg,transparent_38%,rgba(255,255,255,.3)_50%,transparent_62%)]"
            />
            <button
              type="button"
              onClick={() => setFlipped(true)}
              tabIndex={flipped ? -1 : 0}
              aria-label={`Flip ${movie.title} to read the review`}
              className={`absolute inset-0 rounded-xl ${focus}`}
            />
          </div>

          {/* Back: cream ticket stub */}
          <div
            style={{ ...hidden, transform: "rotateY(180deg)" }}
            onClick={() => setFlipped(false)}
            className="ticket-flip absolute inset-0 flex flex-col bg-cream p-4 font-ticket text-ink"
          >
            <div className="flex items-start justify-between">
              <span className="text-[10px] font-bold uppercase tracking-[0.3em]">Admit one</span>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  setFlipped(false);
                }}
                tabIndex={flipped ? 0 : -1}
                aria-label="Flip back to the poster"
                className={`-m-1 rounded p-1 ${focus}`}
              >
                <RotateCcw size={14} />
              </button>
            </div>
            <p className="mt-2 font-marquee text-[1.7rem] uppercase leading-none">{movie.title}</p>
            <div className="my-3 border-t-2 border-dashed border-ink/30" />
            <div className="flex gap-0.5" role="img" aria-label={`${movie.rating} out of 5 stars`}>
              {Array.from({ length: 5 }, (_, i) => (
                <Star
                  key={i}
                  size={15}
                  className={i < movie.rating ? "fill-marquee text-marquee" : "text-ink/25"}
                />
              ))}
            </div>
            <p className="mt-2 line-clamp-4 text-[13px] leading-snug">&ldquo;{movie.review}&rdquo;</p>
            <p className="mt-auto text-[11px] tabular-nums text-ink/70">
              {movie.user} · {movie.watched}
            </p>
            <Link
              href={movie.href ?? "/films"}
              tabIndex={flipped ? 0 : -1}
              className={`mt-3 flex h-10 items-center justify-center gap-2 rounded bg-velvet text-sm font-bold text-cream transition-[background-color,transform] hover:bg-velvet-deep active:scale-[0.98] ${focus}`}
            >
              View film <ArrowRight size={15} />
            </Link>
          </div>
        </motion.div>
      </motion.div>
    </div>
  );
}
