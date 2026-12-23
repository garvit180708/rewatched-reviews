const TRAKT_BASE_URL = "https://api.trakt.tv";

export interface SearchResultItem {
  Title: string;
  Year: string;
  imdbID: string;
  Type: "movie" | "series";
  Poster: string;
}

export interface SearchResponse {
  Search?: SearchResultItem[];
  totalResults?: string;
  Response: "True" | "False";
  Error?: string;
}

export interface MovieDetail {
  Title: string;
  Year: string;
  Rated: string;
  Runtime: string;
  Genre: string;
  Director: string;
  Writer: string;
  Actors: string;
  Plot: string;
  Language: string;
  Country: string;
  Poster: string;
  Backdrop: string | null;
  Tint: string | null;
  Tagline: string;
  /** YouTube video ID, when Trakt knows a trailer. */
  Trailer: string | null;
  Cast: { name: string; character: string; photo: string | null }[];
  Related: GridMovie[];
  traktRating: string;
  traktVotes: string;
  imdbID: string;
  Type: "movie" | "series";
  Response: "True" | "False";
  Error?: string;
}

/** The small shape every poster grid, shelf and carousel uses. */
export interface GridMovie {
  imdbId: string;
  title: string;
  year?: string;
  poster?: string | null;
  /** Dominant poster colour, used for ambient light. */
  tint?: string | null;
  watchers?: number;
}

function getClientId() {
  const id = process.env.TRAKT_CLIENT_ID?.trim();
  if (!id) {
    throw new Error(
      "TRAKT_CLIENT_ID is not set. Add it to your .env file — create an app at https://trakt.tv/oauth/applications"
    );
  }
  return id;
}

/** GET a Trakt endpoint. Returns null on 404. */
async function traktFetch(path: string) {
  const res = await fetch(`${TRAKT_BASE_URL}${path}`, {
    headers: {
      "Content-Type": "application/json",
      "User-Agent": "Rewatched/1.0.0",
      "trakt-api-version": "2",
      "trakt-api-key": getClientId(),
    },
    next: { revalidate: 3600 },
  });
  if (res.status === 404) return null;
  if (!res.ok) throw new Error(`Trakt request failed: ${res.status}`);
  return { data: await res.json(), headers: res.headers };
}

// Trakt returns image URLs without a scheme and forbids hotlinking them,
// so posters are served (and cached) through our own /api/images route.
function toImage(src: string | undefined): string | null {
  if (!src) return null;
  const url = src.startsWith("http") ? src : `https://${src}`;
  return `/api/images?src=${encodeURIComponent(url)}`;
}

function toPoster(images: any): string {
  return toImage(images?.poster?.[0]) ?? "N/A";
}

function toTint(item: any): string | null {
  const colour = item?.colors?.poster?.[0];
  return /^#[0-9a-f]{6}$/i.test(colour ?? "") ? colour : null;
}

function toGrid(item: any, watchers?: number): GridMovie[] {
  // Pages and saved entries are keyed by IMDb ID, so skip titles without one.
  if (!item?.ids?.imdb) return [];
  return [
    {
      imdbId: item.ids.imdb,
      title: item.title,
      year: item.year ? String(item.year) : "",
      poster: toPoster(item.images),
      tint: toTint(item),
      watchers,
    },
  ];
}

function titleCase(slug: string) {
  return slug
    .split("-")
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
    .join(" ");
}

function displayName(type: "language" | "region", code?: string | null) {
  if (!code) return "N/A";
  try {
    const value = type === "region" ? code.toUpperCase() : code;
    return new Intl.DisplayNames(["en"], { type }).of(value) ?? code;
  } catch {
    return code;
  }
}

function names(entries: any[] | undefined, limit = 3) {
  const unique = Array.from(new Set((entries ?? []).map((e) => e.person?.name).filter(Boolean)));
  return unique.slice(0, limit).join(", ") || "N/A";
}

/** Search movies and series by title (paginated, up to 10 results per page). */
export async function searchMovies(
  query: string,
  page = 1,
  type?: "movie" | "series"
): Promise<SearchResponse> {
  const traktType = type === "movie" ? "movie" : type === "series" ? "show" : "movie,show";
  const params = new URLSearchParams({
    query,
    page: String(page),
    limit: "10",
    extended: "full,images",
  });
  const res = await traktFetch(`/search/${traktType}?${params.toString()}`);

  const results: SearchResultItem[] = (res?.data ?? []).flatMap((hit: any) => {
    const item = hit[hit.type];
    // Everything saved in the database is keyed by IMDb ID, so skip titles without one.
    if (!item?.ids?.imdb) return [];
    return [
      {
        Title: item.title,
        Year: item.year ? String(item.year) : "",
        imdbID: item.ids.imdb,
        Type: hit.type === "show" ? "series" : "movie",
        Poster: toPoster(item.images),
      },
    ];
  });

  if (results.length === 0) return { Response: "False", Error: "No results found." };
  return {
    Response: "True",
    Search: results,
    totalResults: res?.headers.get("x-pagination-item-count") ?? String(results.length),
  };
}

/** Get full details for a single title by IMDb ID. */
export async function getMovieById(imdbId: string): Promise<MovieDetail> {
  const notFound = { Response: "False", Error: "Not found" } as MovieDetail;
  if (!/^tt\d+$/.test(imdbId)) return notFound;

  // Look the ID up first to learn whether it is a movie or a series.
  const lookup = await traktFetch(`/search/imdb/${imdbId}?type=movie,show`);
  const hit = lookup?.data?.[0];
  if (!hit) return notFound;

  const path = `/${hit.type === "show" ? "shows" : "movies"}/${hit[hit.type].ids.trakt}`;
  const [summary, people, related] = await Promise.all([
    traktFetch(`${path}?extended=full,images`),
    // Cast and related titles are optional: still show the page if these fail.
    traktFetch(`${path}/people?extended=images`).catch(() => null),
    traktFetch(`${path}/related?limit=14&extended=full,images`).catch(() => null),
  ]);
  if (!summary) return notFound;

  const item = summary.data;
  const crew = people?.data?.crew ?? {};
  const directors = (crew.directing ?? []).filter((c: any) => c.jobs?.includes("Director"));
  // Series list their creators under "created by" rather than a single director.
  const creators = (crew["created by"] ?? []) as any[];

  return {
    Response: "True",
    Title: item.title,
    Year: item.year ? String(item.year) : "",
    Rated: item.certification || "N/A",
    Runtime: item.runtime ? `${item.runtime} min` : "N/A",
    Genre: (item.genres ?? []).map(titleCase).join(", "),
    Director: names(directors.length > 0 ? directors : creators),
    Writer: names(crew.writing),
    Actors: names(people?.data?.cast, 4),
    Plot: item.overview || "",
    Language: displayName("language", item.language),
    Country: displayName("region", item.country),
    Poster: toPoster(item.images),
    Backdrop: toImage(item.images?.fanart?.[0]),
    Tint: toTint(item),
    Tagline: item.tagline || "",
    Trailer: item.trailer?.match(/(?:v=|youtu\.be\/)([\w-]{11})/)?.[1] ?? null,
    Cast: (people?.data?.cast ?? []).slice(0, 12).map((c: any) => ({
      name: c.person?.name ?? "",
      character: c.characters?.[0] ?? "",
      photo: toImage(c.person?.images?.headshot?.[0]),
    })),
    Related: ((related?.data ?? []) as any[]).flatMap((m) => toGrid(m)),
    traktRating: item.rating ? item.rating.toFixed(1) : "N/A",
    traktVotes: item.votes ? item.votes.toLocaleString("en-US") : "0",
    imdbID: imdbId,
    Type: hit.type === "show" ? "series" : "movie",
  };
}

/** Titles similar to a film or series, by IMDb ID. */
export async function getRelated(imdbId: string): Promise<{ kind: "movies" | "shows"; movies: GridMovie[] } | null> {
  if (!/^tt\d+$/.test(imdbId)) return null;
  for (const kind of ["movies", "shows"] as const) {
    const res = await traktFetch(`/${kind}/${imdbId}/related?limit=20&extended=full,images`);
    if (res) return { kind, movies: (res.data as any[]).flatMap((m) => toGrid(m)) };
  }
  return null;
}

/** Fallback poster placeholder when a title has no poster. */
export function posterUrl(poster: string | null | undefined) {
  if (!poster || poster === "N/A") return "/poster-placeholder.svg";
  return poster;
}

export const SORTS = ["trending", "popular", "anticipated"] as const;
export type Sort = (typeof SORTS)[number];

/** Browse Trakt's charts, optionally by genre. */
export async function browse({
  kind = "movies",
  sort = "trending",
  genre,
  page = 1,
  limit = 30,
}: {
  kind?: "movies" | "shows";
  sort?: Sort;
  genre?: string;
  page?: number;
  limit?: number;
}): Promise<GridMovie[]> {
  const params = new URLSearchParams({ page: String(page), limit: String(limit), extended: "full,images" });
  if (genre) params.set("genres", genre);
  const res = await traktFetch(`/${kind}/${sort}?${params}`);
  // "popular" returns plain titles; the other charts wrap them with a count.
  return ((res?.data ?? []) as any[]).flatMap((row) => toGrid(row.movie ?? row.show ?? row, row.watchers));
}

/** Trending films with the extra details the flip cards and film strip show. */
export async function getNowShowing(skip = 0) {
  const res = await traktFetch("/movies/trending?page=1&limit=24&extended=full,images");
  return ((res?.data ?? []) as any[])
    .map((row) => row.movie)
    .filter((m) => m?.ids?.imdb)
    .slice(skip)
    .map((m) => ({
      id: m.ids.imdb as string,
      title: m.title as string,
      year: (m.year ?? 0) as number,
      genre: titleCase(m.genres?.[0] ?? "film"),
      hue: ["#2a2a2e", "#0b0b0c"] as [string, string],
      accent: "#B81D24",
      rating: Math.min(5, Math.max(1, Math.round((m.rating ?? 0) / 2))),
      review: ((m.overview ?? "") as string).slice(0, 150),
      user: "Now showing",
      watched: String(m.year ?? ""),
      poster: posterUrl(toPoster(m.images)),
      href: `/movie/${m.ids.imdb}`,
    }));
}
