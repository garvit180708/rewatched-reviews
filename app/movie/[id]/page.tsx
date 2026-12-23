import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { PenLine } from "lucide-react";
import { getMovieById } from "@/lib/trakt";
import { getMovieFacts } from "@/lib/wikipedia";
import { prisma } from "@/lib/prisma";
import { getServerSession } from "@/lib/get-session";
import { reviewInclude } from "@/lib/reviews";
import FunFacts from "@/components/films/FunFacts";
import RatingHistogram from "@/components/films/RatingHistogram";
import { ReviewCard } from "@/components/reviews/ReviewCard";
import ReviewForm, { type SavedLog } from "@/components/reviews/ReviewForm";
import Shelf from "@/components/films/Shelf";
import ThumbButton from "@/components/films/ThumbButton";
import TiltPoster from "@/components/ui/TiltPoster";
import TrailerButton from "@/components/films/TrailerButton";
import WatchlistButton from "@/components/films/WatchlistButton";
import { SectionTitle, Pill, EmptyState } from "@/components/ui/UI";

export const dynamic = "force-dynamic";
type Props = { params: Promise<{ id: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id } = await params;
  const movie = await getMovieById(id).catch(() => null);
  return movie?.Response === "True" ? { title: `${movie.Title} (${movie.Year})`, description: movie.Plot.slice(0, 160) } : {};
}

export default async function MoviePage({ params }: Props) {
  const { id } = await params;
  const movie = await getMovieById(id).catch(() => null);
  if (!movie || movie.Response === "False") notFound();

  const session = await getServerSession();
  const mine = { imdbId: id, userId: session?.user?.id ?? "" };
  const [ratings, reviews, facts, myReviews, myEntries, otherLikes] = await Promise.all([
    prisma.review.findMany({ where: { imdbId: id }, select: { rating: true } }),
    prisma.review.findMany({
      where: { imdbId: id },
      orderBy: [{ likes: { _count: "desc" } }, { createdAt: "desc" }],
      take: 50,
      include: reviewInclude(session?.user?.id),
    }),
    getMovieFacts({ title: movie.Title, year: movie.Year, director: movie.Director, actors: movie.Actors }),
    prisma.review.findMany({ where: mine, orderBy: { createdAt: "desc" }, select: { id: true, rating: true, body: true, createdAt: true } }),
    prisma.diaryLog.findMany({ where: mine, orderBy: { watchedOn: "desc" }, select: { id: true, rating: true, notes: true, watchedOn: true } }),
    prisma.filmLike.count({ where: { imdbId: id, userId: { not: mine.userId } } }),
  ]);
  // Older logs can have lost either half, so fall back to the diary entry.
  const logs: SavedLog[] = myReviews.length
    ? myReviews.map((r) => ({ url: `/api/reviews/${r.id}`, rating: r.rating, body: r.body, date: r.createdAt.toISOString() }))
    : myEntries.map((e) => ({ url: `/api/diary?id=${e.id}`, rating: e.rating, body: e.notes, date: e.watchedOn.toISOString() }));
  const series = movie.Type === "series";
  const entry = { imdbId: movie.imdbID, movieTitle: movie.Title, moviePoster: movie.Poster, movieYear: movie.Year };

  return (
    <div className="relative isolate -mt-16">
      {/* Backdrop fades into the page; the poster's own colour lights the rest. */}
      <div aria-hidden className="absolute inset-x-0 top-0 -z-10 h-[620px] overflow-x-clip">
        {movie.Backdrop && (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={movie.Backdrop} alt="" className="h-full w-full object-cover object-top opacity-60 [mask-image:linear-gradient(to_bottom,#000_35%,transparent)]" />
        )}
        <div className="absolute inset-0 bg-gradient-to-r from-void/90 via-void/50 to-void/20" />
        <div className="absolute -left-40 top-52 h-96 w-[640px] rounded-full opacity-25 blur-[120px]" style={{ backgroundColor: movie.Tint ?? "#B81D24" }} />
      </div>

      <div className="mx-auto max-w-6xl px-4 pt-32 sm:px-6 sm:pt-48">
        <section className="grid gap-8 md:grid-cols-[250px_minmax(0,1fr)] lg:grid-cols-[250px_minmax(0,1fr)_270px] lg:gap-10">
          <div className="mx-auto w-48 md:mx-0 md:w-full">
            <TiltPoster poster={movie.Poster} title={movie.Title} tint={movie.Tint} eager />
          </div>

          <div>
            <h1 className="font-marquee text-5xl leading-[0.95] text-bone [text-wrap:balance] sm:text-7xl">{movie.Title}</h1>
            <p className="mt-3 text-base text-bone/85">
              {[movie.Year, series ? "Series" : null].filter(Boolean).join(", ")}
              {movie.Director !== "N/A" && <>, {series ? "created" : "directed"} by <span className="font-medium text-bone">{movie.Director}</span></>}
            </p>
            <div className="mt-4 flex flex-wrap gap-2">
              {movie.Genre.split(", ").filter(Boolean).map((g) => <Pill key={g}>{g}</Pill>)}
              {movie.Rated !== "N/A" && <Pill>{movie.Rated}</Pill>}
              {movie.Runtime !== "N/A" && <Pill>{movie.Runtime}</Pill>}
            </div>
            {movie.Tagline && <p className="mt-6 text-lg font-medium text-bone">{movie.Tagline}</p>}
            <p className={`${movie.Tagline ? "mt-2" : "mt-6"} max-w-[65ch] leading-relaxed text-bone/85`}>{movie.Plot}</p>
            <dl className="mt-6 grid max-w-xl grid-cols-1 gap-4 text-sm sm:grid-cols-3">
              <Detail label="Written by" value={movie.Writer} />
              <Detail label="Language" value={movie.Language} />
              <Detail label="Country" value={movie.Country} />
            </dl>
          </div>

          <aside className="flex flex-col gap-3 md:col-start-2 lg:col-start-auto">
            <a href="#log" className="btn btn-primary"><PenLine size={16} aria-hidden /> {logs.length ? "Your log" : "Rate or review"}</a>
            <ThumbButton film={entry} others={otherLikes} />
            <WatchlistButton {...entry} />
            {movie.Trailer && <TrailerButton id={movie.Trailer} title={movie.Title} />}
            <div className="mt-3 rounded-xl border border-line bg-reel/80 p-4">
              {ratings.length > 0 ? (
                <RatingHistogram ratings={ratings.map((r) => r.rating)} />
              ) : (
                <p className="text-sm text-smoke">No ratings on Rewatched yet.</p>
              )}
              {movie.traktRating !== "N/A" && (
                <p className="mt-4 border-t border-line pt-3 text-xs tabular-nums text-smoke">
                  Trakt members: <span className="text-bone">{movie.traktRating}</span>/10 from {movie.traktVotes} votes
                </p>
              )}
            </div>
          </aside>
        </section>

        {movie.Cast.length > 0 && (
          <section className="mt-16">
            <SectionTitle>Cast</SectionTitle>
            <ul className="shelf -mx-4 flex gap-4 overflow-x-auto px-4 pb-2">
              {movie.Cast.map((c, i) => (
                <li key={`${c.name}-${i}`} className="w-24 shrink-0 text-center">
                  <span className="relative mx-auto flex h-20 w-20 items-center justify-center overflow-hidden rounded-full bg-curtain text-xl font-semibold text-smoke">
                    {c.name[0]}
                    {/* Sits over the initial, which shows if there is no photo. */}
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    {c.photo && <img src={c.photo} alt="" loading="lazy" className="absolute inset-0 h-full w-full object-cover" />}
                  </span>
                  <p className="mt-2 text-sm font-medium leading-tight text-bone">{c.name}</p>
                  <p className="mt-0.5 line-clamp-2 text-xs text-smoke">{c.character}</p>
                </li>
              ))}
            </ul>
          </section>
        )}

        <section id="log" className="mt-16 max-w-4xl">
          <SectionTitle>{logs.length ? "Your log" : `Log this ${series ? "series" : "film"}`}</SectionTitle>
          <ReviewForm {...entry} tint={movie.Tint} logs={logs} />
        </section>

        <section className="mt-16 max-w-3xl">
          <SectionTitle>Reviews</SectionTitle>
          {reviews.length === 0 ? (
            <EmptyState title="No reviews yet" body={`Be the first to say something about ${movie.Title}.`} />
          ) : (
            <div className="flex flex-col gap-4">
              {reviews.map((r) => <ReviewCard key={r.id} review={r} />)}
            </div>
          )}
        </section>

        <FunFacts facts={facts} />

        <div className="mt-16">
          <Shelf title="More like this" movies={movie.Related} action={<Link href={series ? "/films?kind=shows" : "/films"} className="px-2 text-sm text-smoke transition-colors hover:text-bone">Browse all</Link>} />
        </div>
      </div>
    </div>
  );
}

function Detail({ label, value }: { label: string; value?: string }) {
  if (!value || value === "N/A") return null;
  return (
    <div>
      <dt className="text-xs text-ash">{label}</dt>
      <dd className="mt-0.5 text-bone/90">{value}</dd>
    </div>
  );
}
