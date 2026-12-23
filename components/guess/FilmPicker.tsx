"use client";

import { useEffect, useState } from "react";
import { posterUrl, type SearchResultItem } from "@/lib/trakt";

export type PickedFilm = { imdbId: string; title: string; year: string };

/** Type-ahead film search. Picking a result submits it. */
export default function FilmPicker({ onPick, disabled }: { onPick: (f: PickedFilm) => void; disabled?: boolean }) {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<SearchResultItem[]>([]);
  const [selected, setSelected] = useState(0);
  const [status, setStatus] = useState("");
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const q = query.trim();
    setResults([]);
    setStatus("");
    if (q.length < 2) return;
    const abort = new AbortController();
    setStatus("Searching…");
    const t = setTimeout(async () => {
      try {
        const res = await fetch(`/api/movies/search?type=movie&q=${encodeURIComponent(q)}`, { signal: abort.signal });
        if (!res.ok) throw new Error();
        const found: SearchResultItem[] = (await res.json()).Search ?? [];
        setResults(found.slice(0, 7));
        setSelected(0);
        setStatus(found.length ? "" : "No film by that name.");
      } catch {
        if (!abort.signal.aborted) setStatus("Search isn't responding. Try again.");
      }
    }, 250);
    return () => {
      clearTimeout(t);
      abort.abort();
    };
  }, [query]);

  function pick(r?: SearchResultItem) {
    if (!r || disabled) return;
    setQuery("");
    onPick({ imdbId: r.imdbID, title: r.Title, year: r.Year });
  }

  const showing = open && (results.length > 0 || status !== "");
  return (
    <div className="relative min-w-0 flex-1 basis-60" onBlur={(e) => !e.currentTarget.contains(e.relatedTarget) && setOpen(false)}>
      <input
        role="combobox"
        aria-label="Name the film"
        aria-expanded={showing}
        aria-controls="film-picker"
        aria-autocomplete="list"
        aria-activedescendant={showing && results[selected] ? `pick-${results[selected].imdbID}` : undefined}
        autoComplete="off"
        value={query}
        placeholder="Name the film"
        onFocus={() => setOpen(true)}
        onChange={(e) => {
          setQuery(e.target.value);
          setOpen(true);
        }}
        onKeyDown={(e) => {
          if (e.key === "Escape") setOpen(false);
          if (e.key === "Enter") {
            e.preventDefault();
            pick(results[selected]);
          }
          if ((e.key === "ArrowDown" || e.key === "ArrowUp") && results.length) {
            e.preventDefault();
            setSelected((s) => (s + (e.key === "ArrowDown" ? 1 : -1) + results.length) % results.length);
          }
        }}
        className="field !h-12 !text-base"
      />
      {showing && (
        <ul id="film-picker" role="listbox" aria-label="Films" className="absolute inset-x-0 top-14 z-30 max-h-80 animate-rise-in overflow-y-auto rounded-xl border border-line-strong bg-reel p-1.5 shadow-2xl">
          {results.map((r, i) => (
            <li
              key={r.imdbID}
              id={`pick-${r.imdbID}`}
              role="option"
              aria-selected={i === selected}
              onPointerMove={() => setSelected(i)}
              onMouseDown={(e) => e.preventDefault()} // keep focus in the box
              onClick={() => pick(r)}
              className={`flex cursor-pointer items-center gap-3 rounded-lg p-2 ${i === selected ? "bg-curtain" : ""}`}
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={posterUrl(r.Poster)} alt="" className="h-12 w-8 shrink-0 rounded object-cover" />
              <span className="min-w-0 flex-1 truncate text-sm font-medium text-bone">{r.Title}</span>
              <span className="text-xs tabular-nums text-smoke">{r.Year}</span>
            </li>
          ))}
          {status && <li role="status" className="px-3 py-3 text-sm text-smoke">{status}</li>}
        </ul>
      )}
    </div>
  );
}
