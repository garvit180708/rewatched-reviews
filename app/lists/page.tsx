"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useSession } from "@/lib/auth-client";
import { useRouter } from "next/navigation";
import Reveal from "@/components/ui/Reveal";
import { GENRES, genreName } from "@/lib/genres";
import { SectionTitle, EmptyState, Pill } from "@/components/ui/UI";
import FilmReelLoader from "@/components/ui/FilmReelLoader";
import { posterUrl } from "@/lib/trakt";

interface ListSummary {
  id: string;
  title: string;
  description: string;
  isRanked: boolean;
  genre: string | null;
  user: { name: string; username: string };
  items: { moviePoster: string | null; movieTitle: string }[];
  _count: { items: number };
}

export default function ListsPage() {
  const { data: session } = useSession();
  const router = useRouter();
  const [lists, setLists] = useState<ListSummary[] | null>(null);
  const [showForm, setShowForm] = useState(false);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [isRanked, setIsRanked] = useState(false);
  const [genre, setGenre] = useState<string | null>(null);
  const [filter, setFilter] = useState<string | null>(null);
  const [creating, setCreating] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    fetch("/api/lists")
      .then((r) => r.json())
      .then(setLists);
  }, []);

  async function createList(e: React.FormEvent) {
    e.preventDefault();
    setCreating(true);
    setError("");
    const res = await fetch("/api/lists", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ title, description, isRanked, genre }),
    }).catch(() => null);
    setCreating(false);
    if (!res?.ok) setError("Couldn't create the list. Try again.");
    else {
      const list = await res.json();
      router.push(`/lists/${list.id}`);
    }
  }

  const chip = (on: boolean) =>
    `inline-flex h-10 items-center rounded-lg border px-3 text-sm transition-colors ${on ? "border-marquee/60 bg-marquee/10 text-marquee" : "border-line-strong text-smoke hover:border-ash hover:text-bone"}`;
  const used = GENRES.filter((g) => lists?.some((l) => l.genre === g));
  const shown = lists?.filter((l) => !filter || l.genre === filter) ?? null;

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
      <div className="flex items-center justify-between">
        <SectionTitle page subtitle="Ranked countdowns, theme collections, or a running favorites list">
          Lists
        </SectionTitle>
        {session?.user && (
          <button
            onClick={() => setShowForm((v) => !v)}
            className="btn btn-primary"
          >
            New list
          </button>
        )}
      </div>

      {showForm && (
        <form onSubmit={createList} className="mb-10 grid animate-rise-in gap-8 rounded-2xl border border-line bg-reel p-5 sm:p-7 lg:grid-cols-[minmax(0,1fr)_280px]">
          <div>
            <label className="text-sm font-medium text-bone">
              Title
              <input required maxLength={120} placeholder="Films that ruined me" value={title} onChange={(e) => setTitle(e.target.value)} className="field mt-2 font-normal" />
            </label>
            <label className="mt-4 block text-sm font-medium text-bone">
              Description (optional)
              <textarea maxLength={1000} value={description} onChange={(e) => setDescription(e.target.value)} rows={2} className="field mt-2 font-normal" />
            </label>
            <fieldset className="mt-4">
              <legend className="mb-2 text-sm font-medium text-bone">Genre (optional)</legend>
              <div className="flex flex-wrap gap-2">
                {GENRES.map((g) => (
                  <button key={g} type="button" aria-pressed={genre === g} onClick={() => setGenre(genre === g ? null : g)} className={chip(genre === g)}>{genreName(g)}</button>
                ))}
              </div>
            </fieldset>
            <label className="mt-5 flex items-center gap-2 text-sm text-smoke">
              <input type="checkbox" checked={isRanked} onChange={(e) => setIsRanked(e.target.checked)} className="h-4 w-4 accent-accent" />
              Ranked, so the order matters
            </label>
            {error && <p role="alert" className="mt-4 text-sm text-accent-soft">{error}</p>}
            <button type="submit" disabled={creating} className="btn btn-primary mt-6">{creating ? "Creating…" : "Create list"}</button>
          </div>

          {/* The card as it will look, turning as the title is typed. */}
          <div aria-hidden className="hidden self-center [perspective:900px] lg:block">
            <div className="rounded-xl border border-line-strong bg-curtain p-5 shadow-2xl transition-transform duration-500" style={{ transform: `rotateY(${-18 + Math.min(title.length, 24)}deg) rotateX(6deg)` }}>
              <div className="mb-5 flex h-28 items-end justify-center gap-2 [transform-style:preserve-3d]">
                {[-14, 0, 14].map((deg) => (
                  <span key={deg} className="h-24 w-16 rounded-md bg-gradient-to-br from-accent to-velvet-deep shadow-lg" style={{ transform: `rotate(${deg / 2}deg) translateY(${Math.abs(deg) / 2}px)` }} />
                ))}
              </div>
              <p className="truncate font-semibold text-bone">{title || "Your list"}</p>
              <p className="mt-1 text-sm text-smoke">{[genre && genreName(genre), isRanked && "Ranked"].filter(Boolean).join(", ") || "No genre"}</p>
            </div>
          </div>
        </form>
      )}

      {used.length > 0 && (
        <div role="group" aria-label="Filter by genre" className="mb-6 flex flex-wrap gap-2">
          <button type="button" aria-pressed={!filter} onClick={() => setFilter(null)} className={chip(!filter)}>All lists</button>
          {used.map((g) => (
            <button key={g} type="button" aria-pressed={filter === g} onClick={() => setFilter(g)} className={chip(filter === g)}>{genreName(g)}</button>
          ))}
        </div>
      )}

      {shown === null ? (
        <FilmReelLoader />
      ) : shown.length === 0 ? (
        <EmptyState title="No public lists yet" body="Be the first to build one." />
      ) : (
        <Reveal key={filter} className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {shown.map((list) => (
            <Link key={list.id} href={`/lists/${list.id}`} className="group overflow-hidden rounded-xl border border-line bg-reel transition-colors hover:border-line-strong">
              <div aria-hidden className="fan flex h-48 items-end justify-center overflow-hidden bg-curtain/60 pt-6">
                {[1, 0, 2].map((i) => (
                  <span key={i} className={`w-[104px] shrink-0 ${i === 0 ? "" : i === 1 ? "-mr-[104px]" : "-ml-[104px]"}`}>
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={posterUrl(list.items[i]?.moviePoster)} alt="" loading="lazy" className={`aspect-[2/3] w-full rounded-lg object-cover shadow-xl ${list.items[i] ? "" : "opacity-25"}`} />
                  </span>
                ))}
              </div>
              <div className="p-4">
                <h2 className="truncate font-semibold text-bone transition-colors group-hover:text-accent-soft">{list.title}</h2>
                <p className="mt-1 text-sm text-smoke">
                  {list.user.name}, {list._count.items} {list._count.items === 1 ? "title" : "titles"}{list.isRanked && ", ranked"}
                </p>
                {list.genre && <div className="mt-3"><Pill>{genreName(list.genre)}</Pill></div>}
                {list.description && <p className="mt-2 line-clamp-2 text-sm text-bone/80">{list.description}</p>}
              </div>
            </Link>
          ))}
        </Reveal>
      )}
    </div>
  );
}
