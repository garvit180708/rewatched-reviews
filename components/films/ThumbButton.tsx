"use client";

import { ThumbsUp } from "lucide-react";
import { useLikes, type LikedFilm } from "@/components/films/useLikes";

/** Thumbs up for a film. `card` is the small round one that sits on posters. */
export default function ThumbButton({ film, others = 0, card }: { film: LikedFilm; others?: number; card?: boolean }) {
  const { isLiked, toggle } = useLikes();
  const on = isLiked(film.imdbId);
  const count = others + (on ? 1 : 0);
  const icon = (
    <span className="[perspective:200px]">
      <ThumbsUp key={String(on)} size={card ? 16 : 18} aria-hidden fill={on ? "currentColor" : "none"} className={on ? "thumb-pop" : ""} />
    </span>
  );

  if (card) {
    return (
      <button
        type="button"
        data-no-magnet
        onClick={() => toggle(film)}
        aria-pressed={on}
        aria-label={`Like ${film.movieTitle}`}
        title={on ? "Liked" : "Like"}
        className={`absolute right-1.5 top-1.5 z-10 flex h-10 w-10 items-center justify-center rounded-full border backdrop-blur-md transition-[opacity,transform,background-color] duration-200 focus-visible:opacity-100 active:scale-90 ${
          on ? "border-marquee/60 bg-marquee text-ink" : "border-bone/15 bg-void/70 text-bone hover:bg-void group-hover:opacity-100 [@media(hover:hover)]:opacity-0"
        }`}
      >
        {icon}
      </button>
    );
  }
  return (
    <button type="button" onClick={() => toggle(film)} aria-pressed={on} className={`btn btn-ghost ${on ? "!border-marquee/60 !text-marquee" : ""}`}>
      {icon}
      {on ? "Liked" : "Like"}
      {count > 0 && <span className="tabular-nums text-smoke">{count}</span>}
    </button>
  );
}
