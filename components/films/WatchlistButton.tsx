"use client";

import { useEffect, useState } from "react";
import { useSession } from "@/lib/auth-client";
import { CheckIcon, PlusIcon } from "@/components/ui/Icons";

export default function WatchlistButton({
  imdbId,
  movieTitle,
  moviePoster,
  movieYear,
}: {
  imdbId: string;
  movieTitle: string;
  moviePoster?: string | null;
  movieYear?: string | null;
}) {
  const { data: session } = useSession();
  const [onList, setOnList] = useState(false);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!session?.user) return;
    fetch("/api/watchlist")
      .then((r) => r.json())
      .then((items) => {
        setOnList(items.some((i: any) => i.imdbId === imdbId));
      });
  }, [session?.user, imdbId]);

  if (!session?.user) return null;

  async function toggle() {
    setLoading(true);
    if (onList) {
      await fetch(`/api/watchlist?imdbId=${imdbId}`, { method: "DELETE" });
      setOnList(false);
    } else {
      await fetch("/api/watchlist", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ imdbId, movieTitle, moviePoster, movieYear }),
      });
      setOnList(true);
    }
    setLoading(false);
  }

  return (
    <button
      onClick={toggle}
      disabled={loading}
      aria-pressed={onList}
      className={`btn btn-ghost ${onList ? "!border-marquee/60" : ""}`}
    >
      {onList ? <CheckIcon /> : <PlusIcon />}
      {onList ? "On watchlist" : "Watchlist"}
    </button>
  );
}
