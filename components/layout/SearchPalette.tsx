"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { Search } from "lucide-react";
import { posterUrl, type GridMovie } from "@/lib/trakt";
import type { Suggestions } from "@/lib/suggest";

const EVENT = "rewatched:search";

/** Opens the palette from anywhere. "log" sends the chosen title straight to its review form. */
export function openSearch(mode: "find" | "log" = "find") {
  window.dispatchEvent(new CustomEvent(EVENT, { detail: mode }));
}

export default function SearchPalette() {
  const router = useRouter();
  const dialog = useRef<HTMLDialogElement>(null);
  const [mode, setMode] = useState<"find" | "log">("find");
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<GridMovie[]>([]);
  const [ideas, setIdeas] = useState<Suggestions | null>(null);
  const [status, setStatus] = useState<"idle" | "loading" | "done" | "error">("idle");
  const [selected, setSelected] = useState(0);

  useEffect(() => {
    const open = (m: "find" | "log") => {
      setMode(m);
      setSelected(0);
      setIdeas(null);
      fetch(`/api/movies/suggested${m === "log" ? "?mode=log" : ""}`)
        .then((r) => (r.ok ? r.json() : null))
        .then(setIdeas)
        .catch(() => {});
      if (!dialog.current?.open) dialog.current?.showModal();
    };
    const onEvent = (e: Event) => open((e as CustomEvent).detail);
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        open("find");
      }
    };
    window.addEventListener(EVENT, onEvent);
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener(EVENT, onEvent);
      window.removeEventListener("keydown", onKey);
    };
  }, []);

  useEffect(() => {
    const q = query.trim();
    if (q.length < 2) {
      setResults([]);
      setSelected(0);
      setStatus("idle");
      return;
    }
    const abort = new AbortController();
    setStatus("loading");
    const t = setTimeout(async () => {
      try {
        const res = await fetch(`/api/movies/search?q=${encodeURIComponent(q)}`, { signal: abort.signal });
        const data = await res.json();
        setResults(
          (data.Search ?? []).slice(0, 7).map((r: any) => ({ imdbId: r.imdbID, title: r.Title, poster: r.Poster, year: [r.Year, r.Type === "series" ? "Series" : "Film"].filter(Boolean).join(", ") }))
        );
        setSelected(0);
        setStatus(res.ok ? "done" : "error");
      } catch {
        if (!abort.signal.aborted) setStatus("error");
      }
    }, 250);
    return () => {
      clearTimeout(t);
      abort.abort();
    };
  }, [query]);

  // Until something is typed, show ideas to pick from.
  const typing = query.trim().length >= 2;
  const items = typing ? results : (ideas?.movies ?? []).slice(0, 10);

  function choose(item?: GridMovie) {
    if (!item) return;
    dialog.current?.close();
    router.push(`/movie/${item.imdbId}${mode === "log" ? "#log" : ""}`);
  }

  function onKeyDown(e: React.KeyboardEvent) {
    const row = typing ? 1 : 5;
    const step = { ArrowDown: row, ArrowUp: -row, ...(query ? {} : { ArrowRight: 1, ArrowLeft: -1 }) }[e.key];
    if (step) {
      e.preventDefault();
      if (items.length) setSelected((s) => (s + step + items.length) % items.length);
    } else if (e.key === "Enter") {
      e.preventDefault();
      choose(items[selected]);
    }
  }

  return (
    <dialog
      ref={dialog}
      aria-label={mode === "log" ? "Log a film" : "Search"}
      onClose={() => setQuery("")}
      onClick={(e) => e.target === dialog.current && dialog.current.close()}
      className="mx-auto mb-auto mt-[12vh] w-[min(600px,calc(100vw-2rem))] overflow-hidden rounded-xl border border-line-strong bg-reel p-0 text-bone shadow-2xl"
    >
      <div className="flex items-center gap-3 border-b border-line px-4">
        <Search size={18} aria-hidden className="shrink-0 text-ash" />
        <input
          autoFocus
          role="combobox"
          aria-expanded={items.length > 0}
          aria-controls="palette-results"
          aria-activedescendant={items[selected] ? `palette-${items[selected].imdbId}` : undefined}
          aria-label="Film or series title"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onKeyDown={onKeyDown}
          placeholder={mode === "log" ? "What did you watch?" : "Search films and series"}
          className="h-14 w-full bg-transparent text-base text-bone placeholder:text-ash focus:outline-none"
        />
        <button type="button" onClick={() => dialog.current?.close()} className="rounded px-2 py-1 text-xs text-smoke hover:bg-curtain hover:text-bone">
          Close
        </button>
      </div>
      {!typing && ideas && items.length > 0 && <p className="px-4 pt-4 text-sm font-medium text-smoke">{ideas.title}</p>}
      <ul id="palette-results" role="listbox" aria-label={typing ? "Results" : "Suggestions"} className={`max-h-[60vh] overflow-y-auto ${typing ? "p-2" : "grid grid-cols-5 gap-2 p-3 [perspective:900px]"}`}>
        {items.map((m, i) => {
          const on = i === selected;
          const shared = {
            id: `palette-${m.imdbId}`,
            role: "option",
            "aria-selected": on,
            onPointerMove: () => setSelected(i),
            onClick: () => choose(m),
          };
          return typing ? (
            <li key={m.imdbId} {...shared} className={`flex cursor-pointer items-center gap-3 rounded-lg p-2 ${on ? "bg-curtain" : ""}`}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={posterUrl(m.poster)} alt="" className="h-14 w-[38px] shrink-0 rounded object-cover" />
              <span className="min-w-0">
                <span className="block truncate text-sm font-medium">{m.title}</span>
                <span className="text-xs tabular-nums text-smoke">{m.year}</span>
              </span>
            </li>
          ) : (
            <li key={m.imdbId} {...shared} aria-label={m.title} className="min-w-0 cursor-pointer rounded-lg p-1">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={posterUrl(m.poster)}
                alt=""
                className={`aspect-[2/3] w-full rounded-lg object-cover transition-[transform,box-shadow] duration-300 ${on ? "shadow-[0_0_0_2px_#F59E0B,0_18px_30px_-10px_#000] [transform:translateZ(46px)_rotateX(6deg)]" : "[transform:rotateX(0)]"}`}
              />
              <span className={`mt-2 block truncate text-xs ${on ? "text-bone" : "text-smoke"}`}>{m.title}</span>
            </li>
          );
        })}
      </ul>
      <p role="status" className={items.length ? "sr-only" : "px-4 pb-5 pt-2 text-center text-sm text-smoke"}>
        {status === "loading" ? "Searching…"
          : status === "error" ? "Search isn't responding. Try again in a moment."
          : status === "done" && !results.length ? "No match. Check the spelling or try the original title."
          : results.length ? `${results.length} results`
          : items.length ? `${items.length} suggestions` : "Type at least two letters."}
      </p>
    </dialog>
  );
}
