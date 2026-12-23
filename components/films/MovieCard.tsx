import Link from "next/link";
import Reveal from "@/components/ui/Reveal";
import ThumbButton from "@/components/films/ThumbButton";
import TiltPoster from "@/components/ui/TiltPoster";
import type { GridMovie } from "@/lib/trakt";

export function MovieCard({ imdbId, title, year, poster, tint }: GridMovie) {
  return (
    <div className="group relative">
    <Link href={`/movie/${imdbId}`} className="block rounded-lg">
      <TiltPoster poster={poster} title={title} tint={tint} />
      <p className="mt-3 truncate text-sm font-medium text-bone transition-colors group-hover:text-accent-soft">{title}</p>
      {year && <p className="mt-0.5 text-xs tabular-nums text-ash">{year}</p>}
    </Link>
    <ThumbButton card film={{ imdbId, movieTitle: title, moviePoster: poster, movieYear: year }} />
    </div>
  );
}

export function PosterGrid({ movies }: { movies: GridMovie[] }) {
  if (movies.length === 0) return null;
  return (
    <Reveal className="grid grid-cols-3 gap-x-4 gap-y-7 sm:grid-cols-4 sm:gap-x-5 md:grid-cols-5 lg:grid-cols-6">
      {movies.map((m) => (
        <MovieCard key={m.imdbId} {...m} />
      ))}
    </Reveal>
  );
}
