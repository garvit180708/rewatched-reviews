"use client";

import { useState } from "react";

export type CinemaMovie = {
  id: string;
  title: string;
  year: number;
  genre: string;
  hue: [string, string]; // fallback poster gradient
  accent: string; // fallback "sun" glow
  rating: number; // 1-5
  review: string;
  user: string;
  watched: string;
  poster?: string; // real poster URL (Trakt); falls back to the drawn art
  href?: string; // optional "View film" link in the film strip
};

export default function PosterArt({ movie }: { movie: CinemaMovie }) {
  const [broken, setBroken] = useState(false);
  const real = movie.poster && !broken;

  return (
    <div
      className="relative h-full w-full overflow-hidden [container-type:inline-size]"
      style={{ background: `linear-gradient(165deg, ${movie.hue[0]}, ${movie.hue[1]})` }}
    >
      {real ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={movie.poster}
          alt={`${movie.title} poster`}
          loading="lazy"
          referrerPolicy="no-referrer"
          onError={() => setBroken(true)}
          className="absolute inset-0 h-full w-full object-cover"
        />
      ) : (
        <>
          <div
            className="absolute left-1/2 top-[18%] aspect-square h-[48%] -translate-x-1/2 rounded-full"
            style={{ background: `radial-gradient(circle at 40% 35%, ${movie.accent}, transparent 68%)` }}
          />
          <div className="absolute inset-x-0 bottom-0 h-[42%] bg-gradient-to-t from-black/90 to-transparent" />
          <div className="grain absolute inset-0 opacity-25 mix-blend-overlay" />
          <div className="absolute inset-x-4 bottom-4">
            <p className="font-marquee text-[15cqw] uppercase leading-[0.9] tracking-wide text-cream [overflow-wrap:anywhere]">
              {movie.title}
            </p>
            <p className="mt-2 text-[10px] uppercase tracking-[0.28em] text-cream/70">
              {movie.genre} · {movie.year}
            </p>
          </div>
        </>
      )}
    </div>
  );
}
