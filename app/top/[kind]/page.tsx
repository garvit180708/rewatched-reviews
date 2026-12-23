"use client";

import { use, useEffect, useState } from "react";
import Link from "next/link";
import FilmReelLoader from "@/components/ui/FilmReelLoader";
import HoldToDelete from "@/components/ui/HoldToDelete";
import { AddToList, ListRow, type ListItem } from "@/components/films/ListEditor";
import { EmptyState, SectionTitle } from "@/components/ui/UI";
import { useSession } from "@/lib/auth-client";

const arrow = "flex h-9 w-9 items-center justify-center rounded border border-line-strong text-sm text-bone transition-colors hover:border-ash disabled:opacity-30";

export default function TopListPage({ params }: { params: Promise<{ kind: string }> }) {
  const series = use(params).kind === "series";
  const { data: session, isPending } = useSession();
  const [list, setList] = useState<{ id: string; items: ListItem[] } | null>(null);
  const [loading, setLoading] = useState(true);

  async function load() {
    const res = await fetch(`/api/lists/top?kind=${series ? "series" : "movies"}`).catch(() => null);
    if (res?.ok) setList(await res.json());
    setLoading(false);
  }

  useEffect(() => {
    if (session?.user) load();
    else setLoading(false);
  }, [session?.user, series]);

  if (isPending || loading) return <FilmReelLoader />;

  if (!session?.user) {
    return (
      <div className="mx-auto max-w-lg px-6 py-16 text-center">
        <EmptyState title="Sign in to rank your favorites" action={<Link href="/sign-in" className="btn btn-primary">Sign in</Link>} />
      </div>
    );
  }
  if (!list) {
    return (
      <div className="mx-auto max-w-lg px-6 py-16 text-center">
        <EmptyState title="Couldn't load your list" body="Reload the page to try again." />
      </div>
    );
  }

  const { id, items } = list;
  async function removeItem(itemId: string) {
    await fetch(`/api/lists/${id}/items/${itemId}`, { method: "DELETE" });
    load();
  }
  async function move(itemId: string, direction: "up" | "down") {
    await fetch(`/api/lists/${id}/reorder`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ itemId, direction }),
    });
    load();
  }

  return (
    <div className="mx-auto max-w-2xl px-4 py-10 sm:px-6">
      <SectionTitle page subtitle={`Your definitive, ranked ${series ? "top TV shows" : "top movies"}`}>
        {series ? "Top TV Shows" : "Top Movies"}
      </SectionTitle>

      <AddToList listId={id} items={items} type={series ? "series" : "movie"} placeholder={series ? "Add a TV show" : "Add a movie"} onAdded={load} />

      {items.length === 0 ? (
        <EmptyState title="Nothing ranked yet" body="Search above and add your favorites." />
      ) : (
        <div className="flex flex-col gap-3">
          {items.map((item, i) => (
            <ListRow key={item.id} item={item} rank={i + 1}>
              <div className="flex flex-col gap-1">
                <button type="button" onClick={() => move(item.id, "up")} disabled={i === 0} aria-label={`Move ${item.movieTitle} up`} className={arrow}>↑</button>
                <button type="button" onClick={() => move(item.id, "down")} disabled={i === items.length - 1} aria-label={`Move ${item.movieTitle} down`} className={arrow}>↓</button>
              </div>
              <HoldToDelete label="Hold to remove" what={item.movieTitle} onDelete={() => removeItem(item.id)} />
            </ListRow>
          ))}
        </div>
      )}
    </div>
  );
}
