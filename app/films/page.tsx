import Link from "next/link";
import { browse, SORTS, type Sort } from "@/lib/trakt";
import { GENRES, genreName } from "@/lib/genres";
import { PosterGrid } from "@/components/films/MovieCard";
import { EmptyState, SectionTitle } from "@/components/ui/UI";

export const dynamic = "force-dynamic";
export const metadata = { title: "Films and series" };

const LABELS: Record<Sort, string> = { trending: "Trending", popular: "Popular", anticipated: "Most anticipated" };
const PER_PAGE = 30;

type Query = { kind?: string; sort?: string; genre?: string; page?: string };

export default async function FilmsPage(props: { searchParams: Promise<Query> }) {
  const searchParams = await props.searchParams;
  const kind = searchParams.kind === "shows" ? "shows" : "movies";
  const sort = SORTS.find((s) => s === searchParams.sort) ?? "trending";
  const genre = GENRES.find((g) => g === searchParams.genre);
  const page = Math.min(50, Math.max(1, Math.trunc(Number(searchParams.page)) || 1));

  const movies = await browse({ kind, sort, genre, page, limit: PER_PAGE }).catch(() => null);

  // Changing a filter goes back to page one.
  const url = (change: Query) => {
    const q = { kind, sort, genre, ...change };
    const params = new URLSearchParams();
    if (q.kind === "shows") params.set("kind", "shows");
    if (q.sort !== "trending") params.set("sort", q.sort!);
    if (q.genre) params.set("genre", q.genre);
    if (q.page && q.page !== "1") params.set("page", q.page);
    return `/films${params.size ? `?${params}` : ""}`;
  };
  const chip = (on: boolean) =>
    `inline-flex h-10 shrink-0 items-center rounded-lg px-4 text-sm font-medium transition-colors ${on ? "bg-bone text-void" : "text-smoke hover:bg-curtain hover:text-bone"}`;

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
      <SectionTitle page>{kind === "shows" ? "Series" : "Films"}</SectionTitle>

      <div className="mb-3 flex flex-wrap gap-3">
        <nav aria-label="Type" className="flex rounded-xl border border-line p-1">
          <Link href={url({ kind: "movies" })} aria-current={kind === "movies" ? "true" : undefined} className={chip(kind === "movies")}>Films</Link>
          <Link href={url({ kind: "shows" })} aria-current={kind === "shows" ? "true" : undefined} className={chip(kind === "shows")}>Series</Link>
        </nav>
        <nav aria-label="Chart" className="shelf flex max-w-full overflow-x-auto rounded-xl border border-line p-1">
          {SORTS.map((s) => (
            <Link key={s} href={url({ sort: s })} aria-current={s === sort ? "true" : undefined} className={chip(s === sort)}>{LABELS[s]}</Link>
          ))}
        </nav>
      </div>
      <nav aria-label="Genre" className="shelf -mx-4 mb-8 flex gap-1 overflow-x-auto px-4 pb-1 sm:mx-0 sm:flex-wrap sm:px-0">
        <Link href={url({ genre: undefined })} aria-current={!genre ? "true" : undefined} className={chip(!genre)}>All genres</Link>
        {GENRES.map((g) => (
          <Link key={g} href={url({ genre: g })} aria-current={g === genre ? "true" : undefined} className={chip(g === genre)}>{genreName(g)}</Link>
        ))}
      </nav>

      {movies === null ? (
        <EmptyState title="Trakt isn't responding" body="Try again in a moment." />
      ) : movies.length === 0 ? (
        <EmptyState title="Nothing here" body="Try another genre or chart." />
      ) : (
        <PosterGrid key={url({ page: String(page) })} movies={movies} />
      )}

      <nav aria-label="Pages" className="mt-12 flex items-center justify-center gap-4">
        {page > 1 && <Link href={url({ page: String(page - 1) })} className="btn btn-ghost">Previous</Link>}
        <span className="text-sm tabular-nums text-smoke">Page {page}</span>
        {movies && movies.length >= PER_PAGE - 5 && page < 50 && <Link href={url({ page: String(page + 1) })} className="btn btn-ghost">Next</Link>}
      </nav>
    </div>
  );
}
