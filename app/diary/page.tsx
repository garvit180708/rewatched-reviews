"use client";

import FilmReelLoader from "@/components/ui/FilmReelLoader";
import { useEffect, useState } from "react";
import Link from "next/link";
import { Repeat2 } from "lucide-react";
import HoldToDelete from "@/components/ui/HoldToDelete";
import TiltPoster from "@/components/ui/TiltPoster";
import { useSession } from "@/lib/auth-client";
import { StarDisplay } from "@/components/reviews/StarRating";
import { SectionTitle, EmptyState } from "@/components/ui/UI";

interface DiaryEntry {
  id: string;
  imdbId: string;
  movieTitle: string;
  moviePoster: string | null;
  movieYear: string | null;
  rating: number | null;
  watchedOn: string;
  rewatch: boolean;
  notes: string;
}

export default function DiaryPage() {
  const { data: session, isPending } = useSession();
  const [entries, setEntries] = useState<DiaryEntry[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!session?.user) {
      setLoading(false);
      return;
    }
    fetch("/api/diary")
      .then((r) => r.json())
      .then(setEntries)
      .finally(() => setLoading(false));
  }, [session?.user]);

  async function removeEntry(id: string) {
    const res = await fetch(`/api/diary?id=${id}`, { method: "DELETE" }).catch(() => null);
    if (res?.ok) setEntries((e) => e.filter((x) => x.id !== id));
  }

  if (isPending || loading) {
    return <FilmReelLoader />;
  }

  if (!session?.user) {
    return (
      <div className="mx-auto max-w-lg px-6 py-16 text-center">
        <EmptyState
          title="Sign in to keep a diary"
          body="Your diary logs every watch with a date, so you can look back on your year in film."
          action={
            <Link href="/sign-in" className="btn btn-primary">
              Sign in
            </Link>
          }
        />
      </div>
    );
  }

  const year = new Date().getFullYear();
  const thisYear = entries.filter((e) => new Date(e.watchedOn).getFullYear() === year);
  const months = Object.entries(
    entries.reduce<Record<string, DiaryEntry[]>>((groups, e) => {
      const key = new Date(e.watchedOn).toLocaleDateString("en-GB", { month: "long", year: "numeric" });
      (groups[key] ??= []).push(e);
      return groups;
    }, {})
  );

  // Log entries are created from the movie page's review form (with a
  // "watched on" date defaulting to today) — see ReviewForm + the
  // /api/reviews route. This page focuses on the timeline view. Diary
  // entries can also be added directly for rewatches without a review.
  return (
    <div className="mx-auto max-w-3xl px-4 py-10 sm:px-6">
      <SectionTitle page subtitle={`${thisYear.length} logged in ${year}, ${entries.length} in all. Deleting one also deletes its review.`}>
        Your diary
      </SectionTitle>

      {entries.length === 0 ? (
        <EmptyState
          title="Nothing logged yet"
          body="Find a film and log it to start your diary."
          action={
            <Link href="/search" className="btn btn-primary">
              Find a film
            </Link>
          }
        />
      ) : (
        months.map(([month, logs]) => (
          <section key={month} className="mb-10">
            <h2 className="sticky top-16 z-10 -mx-2 mb-2 flex items-baseline justify-between bg-void/95 px-2 py-3 text-lg font-semibold text-bone">
              {month}
              <span className="text-sm font-normal tabular-nums text-smoke">{logs.length} logged</span>
            </h2>
            <ol className="divide-y divide-line">
              {logs.map((entry) => (
                <li key={entry.id} className="group flex items-center gap-4 py-3 sm:gap-6">
                  <time dateTime={entry.watchedOn} className="w-10 shrink-0 text-center font-marquee text-4xl leading-none text-smoke transition-colors group-hover:text-marquee">
                    {new Date(entry.watchedOn).getDate()}
                  </time>
                  <Link href={`/movie/${entry.imdbId}`} tabIndex={-1} aria-hidden className="w-12 shrink-0">
                    <TiltPoster poster={entry.moviePoster} title={entry.movieTitle} />
                  </Link>
                  <div className="min-w-0 flex-1">
                    <Link href={`/movie/${entry.imdbId}`} className="font-medium text-bone transition-colors hover:text-accent-soft">
                      {entry.movieTitle} <span className="text-sm font-normal text-smoke">{entry.movieYear}</span>
                    </Link>
                    <div className="mt-1 flex items-center gap-2 text-smoke">
                      {entry.rating != null && <StarDisplay rating={entry.rating} />}
                      {entry.rewatch && <Repeat2 size={14} aria-label="Rewatch" />}
                    </div>
                  </div>
                  <HoldToDelete what={`${entry.movieTitle} and its review from your diary`} onDelete={() => removeEntry(entry.id)} />
                </li>
              ))}
            </ol>
          </section>
        ))
      )}
    </div>
  );
}
