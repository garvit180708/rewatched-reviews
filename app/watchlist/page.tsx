"use client";

import FilmReelLoader from "@/components/ui/FilmReelLoader";
import { useEffect, useState } from "react";
import Link from "next/link";
import { useSession } from "@/lib/auth-client";
import { PosterGrid } from "@/components/films/MovieCard";
import PickForMe from "@/components/films/PickForMe";
import { SectionTitle, EmptyState } from "@/components/ui/UI";

interface WatchlistItem {
  id: string;
  imdbId: string;
  movieTitle: string;
  moviePoster: string | null;
  movieYear: string | null;
}

export default function WatchlistPage() {
  const { data: session, isPending } = useSession();
  const [items, setItems] = useState<WatchlistItem[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!session?.user) {
      setLoading(false);
      return;
    }
    fetch("/api/watchlist")
      .then((r) => r.json())
      .then(setItems)
      .finally(() => setLoading(false));
  }, [session?.user]);

  if (isPending || loading) {
    return <FilmReelLoader />;
  }

  if (!session?.user) {
    return (
      <div className="mx-auto max-w-lg px-6 py-16 text-center">
        <EmptyState
          title="Sign in to build a watchlist"
          body="Save films you want to watch and come back to them later."
          action={
            <Link href="/sign-in" className="btn btn-primary">
              Sign in
            </Link>
          }
        />
      </div>
    );
  }

  const movies = items.map((i) => ({ imdbId: i.imdbId, title: i.movieTitle, year: i.movieYear ?? undefined, poster: i.moviePoster }));

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
      <SectionTitle page subtitle={`${items.length} film${items.length === 1 ? "" : "s"} saved for later`}>
        Your watchlist
      </SectionTitle>

      {items.length === 0 ? (
        <EmptyState
          title="Your watchlist is empty"
          body="Search for a film and add it to your watchlist."
          action={
            <Link href="/search" className="btn btn-primary">
              Find a film
            </Link>
          }
        />
      ) : (
        <>
          {items.length > 1 && <PickForMe movies={movies} />}
          <PosterGrid movies={movies} />
        </>
      )}
    </div>
  );
}
