"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import SuggestedPicks from "@/components/films/SuggestedPicks";
import { posterUrl, type SearchResultItem } from "@/lib/trakt";

export type ListItem = { id: string; imdbId: string; movieTitle: string; moviePoster: string | null; movieYear: string | null };

const json = (method: string, body: unknown) => ({ method, headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });

/** Search box, results and suggestions for adding a title to a list. */
export function AddToList({ listId, items, type, placeholder, onAdded }: { listId: string; items: ListItem[]; type?: "movie" | "series"; placeholder: string; onAdded: () => void }) {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<SearchResultItem[]>([]);
  const [searching, setSearching] = useState(false);

  async function search(e: React.FormEvent) {
    e.preventDefault();
    if (!query.trim()) return;
    setSearching(true);
    const res = await fetch(`/api/movies/search?q=${encodeURIComponent(query)}${type ? `&type=${type}` : ""}`).catch(() => null);
    setResults(res?.ok ? (await res.json()).Search ?? [] : []);
    setSearching(false);
  }

  async function add(film: Omit<SearchResultItem, "Type">) {
    await fetch(`/api/lists/${listId}`, json("POST", { imdbId: film.imdbID, movieTitle: film.Title, moviePoster: film.Poster, movieYear: film.Year }));
    setResults([]);
    setQuery("");
    onAdded();
  }

  return (
    <>
      <form onSubmit={search} className="mb-6 flex gap-2">
        <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder={placeholder} aria-label={placeholder} className="field" />
        <button type="submit" className="btn btn-primary">{searching ? "…" : "Search"}</button>
      </form>

      {results.length > 0 ? (
        <div className="mb-8 grid grid-cols-2 gap-3 sm:grid-cols-4">
          {results.map((m) => (
            <button key={m.imdbID} type="button" onClick={() => add(m)} className="rounded-lg border border-line bg-reel p-2 text-left transition-colors hover:border-ash">
              <div className="poster-shadow relative aspect-[2/3] overflow-hidden rounded">
                <Image src={posterUrl(m.Poster)} alt={m.Title} fill className="object-cover" unoptimized />
              </div>
              <p className="mt-1 truncate text-xs text-bone">{m.Title}</p>
            </button>
          ))}
        </div>
      ) : (
        <SuggestedPicks type={type} exclude={items.map((i) => i.imdbId)} onPick={add} />
      )}
    </>
  );
}

/** One title in a list. `rank` shows its number; `children` holds the owner's buttons. */
export function ListRow({ item, rank, children }: { item: ListItem; rank?: number; children?: React.ReactNode }) {
  return (
    <div className="flex items-center gap-3 rounded-lg border border-line bg-reel p-3">
      {rank && <span className="w-6 shrink-0 text-center font-display text-lg tabular-nums text-ash">{rank}</span>}
      <div className="poster-shadow relative h-20 w-14 shrink-0 overflow-hidden rounded">
        <Image src={posterUrl(item.moviePoster)} alt={item.movieTitle} fill className="object-cover" unoptimized />
      </div>
      <Link href={`/movie/${item.imdbId}`} className="flex-1 font-medium text-bone hover:text-accent-soft">
        {item.movieTitle} <span className="text-sm text-smoke">{item.movieYear}</span>
      </Link>
      {children}
    </div>
  );
}
