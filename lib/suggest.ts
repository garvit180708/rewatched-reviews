import { prisma } from "@/lib/prisma";
import { browse, getRelated, type GridMovie } from "@/lib/trakt";

export type Suggestions = { title: string; movies: GridMovie[] };

/**
 * Titles to show before anyone has typed. Built from what the viewer liked or
 * rated highly; everyone else gets what is trending. With `log`, their
 * watchlist comes first, since that is what they are most likely to log.
 */
export async function getSuggestions(
  userId?: string,
  { type, log }: { type?: "movie" | "series"; log?: boolean } = {}
): Promise<Suggestions> {
  const kind = type === "series" ? "shows" : "movies";
  const trending = () => browse({ kind, limit: 24 }).catch(() => [] as GridMovie[]);
  const popular = { title: kind === "shows" ? "Top series right now" : "Top films right now" };
  if (!userId) return { ...popular, movies: await trending() };

  const [reviews, entries, likes, watchlist] = await Promise.all([
    prisma.review.findMany({ where: { userId }, orderBy: { createdAt: "desc" }, select: { imdbId: true, movieTitle: true, rating: true, createdAt: true } }),
    prisma.diaryLog.findMany({ where: { userId }, select: { imdbId: true } }),
    prisma.filmLike.findMany({ where: { userId }, orderBy: { createdAt: "desc" }, take: 10 }),
    log ? prisma.watchlistItem.findMany({ where: { userId }, orderBy: { addedAt: "desc" }, take: 12 }) : [],
  ]);
  const seen = new Set([...reviews, ...entries].map((r) => r.imdbId));
  const fresh = (movies: GridMovie[]) => movies.filter((m) => !seen.has(m.imdbId));

  if (log) {
    const saved = fresh(watchlist.map((w) => ({ imdbId: w.imdbId, title: w.movieTitle, year: w.movieYear ?? "", poster: w.moviePoster })));
    const ids = new Set(saved.map((m) => m.imdbId));
    const rest = fresh(await trending()).filter((m) => !ids.has(m.imdbId));
    return { title: saved.length ? "From your watchlist, then trending" : "Seen one of these?", movies: [...saved, ...rest] };
  }

  const favourites = [...likes, ...reviews.filter((r) => r.rating >= 4)]
    .sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime())
    .slice(0, 3);
  for (const f of favourites) {
    const related = await getRelated(f.imdbId).catch(() => null);
    if (!related || (type && related.kind !== kind)) continue;
    const movies = fresh(related.movies).filter((m) => m.imdbId !== f.imdbId);
    if (movies.length >= 4) return { title: `Because you liked ${f.movieTitle}`, movies };
  }
  return { ...popular, movies: fresh(await trending()) };
}
