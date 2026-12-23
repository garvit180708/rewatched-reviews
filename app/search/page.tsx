import Link from "next/link";
import { browse, posterUrl, searchMovies } from "@/lib/trakt";
import { getServerSession } from "@/lib/get-session";
import { getSuggestions } from "@/lib/suggest";
import { GENRES, genreName } from "@/lib/genres";
import SearchBar from "@/components/layout/SearchBar";
import Shelf from "@/components/films/Shelf";
import { PosterGrid } from "@/components/films/MovieCard";
import { EmptyState } from "@/components/ui/UI";

export const metadata = { title: "Search" };

export default async function SearchPage({ searchParams }: { searchParams: Promise<{ q?: string }> }) {
  const q = String((await searchParams).q ?? "").trim();
  const session = await getServerSession();
  const data = q ? await searchMovies(q).catch(() => null) : undefined;
  const found = Boolean(data?.Search);

  // With nothing to show for a search, offer something worth clicking instead.
  const [suggested, films, series] = found
    ? [null, [], []]
    : await Promise.all([
        session?.user ? getSuggestions(session.user.id).catch(() => null) : null,
        browse({ limit: 24 }).catch(() => []),
        browse({ kind: "shows", limit: 18 }).catch(() => []),
      ]);
  const rows = [films.slice(0, 12), films.slice(12, 24)];
  const personal = suggested?.title.startsWith("Because") ? suggested : null;

  return (
    <div className="relative isolate">
      {!q && films.length > 0 && (
        <div aria-hidden className="absolute inset-x-0 -top-16 -z-10 h-[460px] overflow-hidden opacity-40 [mask-image:linear-gradient(#000_30%,transparent)] [perspective:900px]">
          <div className="absolute inset-x-[-15%] top-0 flex flex-col gap-4 [transform:rotateX(38deg)_rotateZ(-5deg)_scale(1.1)]">
            {rows.map((row, i) => (
              <div key={i} className="flex w-max animate-reelx gap-4" style={{ animationDirection: i ? "reverse" : "normal" }}>
                {[...row, ...row].map((m, j) => (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img key={j} src={posterUrl(m.poster)} alt="" className="aspect-[2/3] w-36 rounded-lg object-cover sm:w-44" />
                ))}
              </div>
            ))}
          </div>
          <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,rgb(10_10_11/0.85),transparent_75%)]" />
        </div>
      )}

      <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
        <div className={q ? "" : "flex flex-col items-center pb-10 pt-14 text-center"}>
          <h1 className="page-title mb-6 break-words">{q ? `Results for "${q}"` : "What are you in the mood for?"}</h1>
          <SearchBar key={q} defaultValue={q} />
          {!q && (
            <nav aria-label="Browse by genre" className="mt-6 flex max-w-3xl flex-wrap justify-center gap-2">
              {GENRES.map((g) => (
                <Link key={g} href={`/films?genre=${g}`} className="flex h-10 items-center rounded-lg border border-line-strong bg-void/70 px-4 text-sm text-smoke transition-colors hover:border-marquee/60 hover:text-bone">{genreName(g)}</Link>
              ))}
            </nav>
          )}
        </div>

        {data === null && <div className="mt-10"><EmptyState title="Trakt isn't responding" body="Try your search again in a moment." /></div>}
        {data && !found && <div className="mt-10"><EmptyState title="No match" body="Check the spelling or try the original title. Or start from one of these." /></div>}
        {data?.Search && (
          <div className="mt-10">
            <PosterGrid key={q} movies={data.Search.map((r) => ({ imdbId: r.imdbID, title: r.Title, year: r.Year, poster: r.Poster }))} />
          </div>
        )}
        {!found && (
          <div className="mt-10 flex flex-col gap-10">
            {personal && <Shelf title={personal.title} movies={personal.movies} />}
            <Shelf title="Top films right now" movies={films} />
            <Shelf title="Top series right now" movies={series} />
          </div>
        )}
      </div>
    </div>
  );
}
