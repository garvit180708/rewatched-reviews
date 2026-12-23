"use client";

import { useEffect, useSyncExternalStore } from "react";
import { useRouter } from "next/navigation";
import { useSession } from "@/lib/auth-client";

export type LikedFilm = { imdbId: string; movieTitle: string; moviePoster?: string | null; movieYear?: string | null };

// One shared copy, so every thumb and the account menu agree with each other.
let films: LikedFilm[] = [];
let owner: string | null = null;
const none: LikedFilm[] = [];
const listeners = new Set<() => void>();
const set = (next: LikedFilm[]) => {
  films = next;
  listeners.forEach((l) => l());
};
const subscribe = (l: () => void) => {
  listeners.add(l);
  return () => void listeners.delete(l);
};

export function useLikes() {
  const router = useRouter();
  const { data: session, isPending } = useSession();
  const userId = session?.user?.id ?? null;
  const likes = useSyncExternalStore(subscribe, () => films, () => none);

  useEffect(() => {
    if (isPending || owner === userId) return;
    owner = userId;
    set([]);
    if (!userId) return;
    fetch("/api/likes")
      .then((r) => (r.ok ? r.json() : Promise.reject()))
      .then((data) => owner === userId && set(data))
      .catch(() => owner === userId && (owner = null)); // try again on the next page
  }, [userId, isPending]);

  async function toggle(film: LikedFilm) {
    if (!userId) return router.push("/sign-in");
    const had = films.some((f) => f.imdbId === film.imdbId);
    const without = () => films.filter((f) => f.imdbId !== film.imdbId);
    set(had ? without() : [film, ...films]);
    const res = await fetch(had ? `/api/likes?imdbId=${film.imdbId}` : "/api/likes", {
      method: had ? "DELETE" : "PUT",
      headers: { "Content-Type": "application/json" },
      body: had ? undefined : JSON.stringify(film),
    }).catch(() => null);
    if (!res?.ok) set(had ? [film, ...without()] : without());
  }

  return { likes, isLiked: (imdbId: string) => likes.some((f) => f.imdbId === imdbId), toggle };
}
