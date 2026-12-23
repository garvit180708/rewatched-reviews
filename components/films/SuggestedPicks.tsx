"use client";

import { useEffect, useState } from "react";
import TiltPoster from "@/components/ui/TiltPoster";
import type { SearchResultItem } from "@/lib/trakt";
import type { Suggestions } from "@/lib/suggest";

/** One-click ideas under an "add a film" box. */
export default function SuggestedPicks({ type, exclude, onPick }: { type?: "movie" | "series"; exclude: string[]; onPick: (m: Omit<SearchResultItem, "Type">) => void }) {
  const [data, setData] = useState<Suggestions | null>(null);

  useEffect(() => {
    const abort = new AbortController();
    fetch(`/api/movies/suggested${type ? `?type=${type}` : ""}`, { signal: abort.signal })
      .then((r) => (r.ok ? r.json() : null))
      .then(setData)
      .catch(() => {});
    return () => abort.abort();
  }, [type]);

  const movies = (data?.movies ?? []).filter((m) => !exclude.includes(m.imdbId)).slice(0, 6);
  if (movies.length === 0) return null;
  return (
    <section className="mb-10">
      <h2 className="mb-3 text-sm font-medium text-smoke">{data!.title}</h2>
      <div className="grid grid-cols-3 gap-3 sm:grid-cols-6">
        {movies.map((m) => (
          <button key={m.imdbId} type="button" aria-label={`Add ${m.title}`} onClick={() => onPick({ imdbID: m.imdbId, Title: m.title, Year: m.year ?? "", Poster: m.poster ?? "N/A" })} className="rounded-lg text-left">
            <TiltPoster poster={m.poster} title="" tint={m.tint} />
            <span className="mt-2 block truncate text-xs text-bone">{m.title}</span>
          </button>
        ))}
      </div>
    </section>
  );
}
