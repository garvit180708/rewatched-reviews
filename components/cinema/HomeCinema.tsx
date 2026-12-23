import Reveal from "@/components/ui/Reveal";
import FlipPosterCard from "./FlipPosterCard";
import FilmStripCarousel from "./FilmStripCarousel";
import type { CinemaMovie } from "./PosterArt";

/** Home page showcase: flip cards, then the film strip. */
export default function HomeCinema({ movies }: { movies: CinemaMovie[] }) {
  return (
    <>
      <Reveal className="mt-8 grid grid-cols-2 gap-6 sm:grid-cols-4">
        {movies.slice(0, 4).map((m) => <FlipPosterCard key={m.id} movie={m} />)}
      </Reveal>
      <div className="mt-14">
        <FilmStripCarousel movies={movies} />
      </div>
    </>
  );
}
