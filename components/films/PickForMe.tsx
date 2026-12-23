"use client";

import { useState } from "react";
import Link from "next/link";
import { motion, useReducedMotion } from "framer-motion";
import { Shuffle } from "lucide-react";
import TiltPoster from "@/components/ui/TiltPoster";
import type { GridMovie } from "@/lib/trakt";

/** Can't decide? Flips a card in 3D and lands on something from the watchlist. */
export default function PickForMe({ movies }: { movies: GridMovie[] }) {
  const reduced = useReducedMotion();
  const [pick, setPick] = useState<{ movie: GridMovie; spin: number } | null>(null);

  function spin() {
    const others = movies.filter((m) => m.imdbId !== pick?.movie.imdbId);
    setPick({ movie: others[Math.floor(Math.random() * others.length)], spin: (pick?.spin ?? 0) + 1 });
  }

  return (
    <div className="mb-10 flex flex-wrap items-center gap-6 rounded-xl border border-line bg-reel p-5">
      {pick && (
        <div className="w-28 shrink-0 [perspective:900px]">
          <motion.div
            key={pick.spin}
            initial={reduced ? false : { rotateY: 720, scale: 0.7 }}
            animate={{ rotateY: 0, scale: 1 }}
            transition={{ duration: 1.1, ease: [0.16, 1, 0.3, 1] }}
          >
            <Link href={`/movie/${pick.movie.imdbId}`}><TiltPoster poster={pick.movie.poster} title={pick.movie.title} eager /></Link>
          </motion.div>
        </div>
      )}
      <div aria-live="polite" className="min-w-0 flex-1 basis-56">
        <h2 className="text-lg font-semibold text-bone">{pick ? pick.movie.title : "Can't decide?"}</h2>
        <p className="mt-1 text-sm text-smoke">{pick ? `Tonight's pick${pick.movie.year ? `, from ${pick.movie.year}` : ""}.` : "Let the projector choose something from your watchlist."}</p>
        <button type="button" onClick={spin} className="btn btn-primary mt-4"><Shuffle size={16} aria-hidden /> {pick ? "Pick again" : "Pick for me"}</button>
      </div>
    </div>
  );
}
