"use client";

import { useRef } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { MovieCard } from "@/components/films/MovieCard";
import type { GridMovie } from "@/lib/trakt";

/** A horizontal row of posters: swipe on touch, arrows on desktop. */
export default function Shelf({ title, movies, action }: { title: string; movies: GridMovie[]; action?: React.ReactNode }) {
  const rail = useRef<HTMLDivElement>(null);
  if (movies.length === 0) return null;
  const scroll = (dir: number) => rail.current?.scrollBy({ left: dir * rail.current.clientWidth * 0.8, behavior: "smooth" });

  return (
    <section>
      <div className="flex items-center justify-between gap-4 border-b border-line pb-3">
        <h2 className="text-xl font-semibold text-bone">{title}</h2>
        <div className="flex items-center gap-2">
          {action}
          {([-1, 1] as const).map((dir) => (
            <button
              key={dir}
              type="button"
              onClick={() => scroll(dir)}
              aria-label={dir < 0 ? `Scroll ${title} back` : `Scroll ${title} forward`}
              className="hidden h-9 w-9 items-center justify-center rounded-lg text-smoke transition-colors hover:bg-curtain hover:text-bone sm:flex"
            >
              {dir < 0 ? <ChevronLeft size={18} /> : <ChevronRight size={18} />}
            </button>
          ))}
        </div>
      </div>
      {/* Padding leaves room for the 3D hover, which overflow would clip. */}
      <div ref={rail} className="shelf -mx-4 flex gap-4 overflow-x-auto px-4 pb-8 pt-6 sm:gap-5">
        {movies.map((m) => (
          <div key={m.imdbId} className="w-32 shrink-0 snap-start scroll-ml-4 sm:w-40">
            <MovieCard {...m} />
          </div>
        ))}
      </div>
    </section>
  );
}
