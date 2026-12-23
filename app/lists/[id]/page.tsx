"use client";

import { use, useEffect, useState } from "react";
import FilmReelLoader from "@/components/ui/FilmReelLoader";
import HoldToDelete from "@/components/ui/HoldToDelete";
import { AddToList, ListRow, type ListItem } from "@/components/films/ListEditor";
import { EmptyState, Pill, SectionTitle } from "@/components/ui/UI";
import { useSession } from "@/lib/auth-client";
import { GENRES, genreName } from "@/lib/genres";

type ListDetail = {
  id: string;
  title: string;
  description: string;
  isRanked: boolean;
  genre: string | null;
  userId: string;
  user: { name: string; username: string };
  items: ListItem[];
};

export default function ListDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const { data: session } = useSession();
  const [list, setList] = useState<ListDetail | null>(null);
  const [missing, setMissing] = useState(false);

  async function load() {
    const res = await fetch(`/api/lists/${id}`).catch(() => null);
    if (res?.ok) setList(await res.json());
    else setMissing(true);
  }

  useEffect(() => {
    load();
  }, [id]);

  async function setGenre(genre: string | null) {
    const res = await fetch(`/api/lists/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ genre }),
    }).catch(() => null);
    if (res?.ok) setList((l) => l && { ...l, genre });
  }

  async function removeItem(itemId: string) {
    await fetch(`/api/lists/${id}/items/${itemId}`, { method: "DELETE" });
    load();
  }

  if (!list) {
    if (!missing) return <FilmReelLoader />;
    return (
      <div className="mx-auto max-w-lg px-6 py-16 text-center">
        <EmptyState title="List not found" body="It may be private, or the address may be wrong." />
      </div>
    );
  }

  const isOwner = session?.user?.id === list.userId;

  return (
    <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6">
      <SectionTitle page subtitle={`by ${list.user.name}${list.isRanked ? " · ranked" : ""}`}>{list.title}</SectionTitle>
      {list.description && <p className="mb-6 text-sm text-bone/80">{list.description}</p>}

      {isOwner ? (
        <>
          <label className="mb-6 flex items-center gap-3 text-sm text-smoke">
            Genre
            <select value={list.genre ?? ""} onChange={(e) => setGenre(e.target.value || null)} className="field !w-auto">
              <option value="">None</option>
              {GENRES.map((g) => <option key={g} value={g}>{genreName(g)}</option>)}
            </select>
          </label>
          <AddToList listId={list.id} items={list.items} placeholder="Add a film to this list" onAdded={load} />
        </>
      ) : (
        list.genre && <div className="mb-6"><Pill>{genreName(list.genre)}</Pill></div>
      )}

      {list.items.length === 0 ? (
        <EmptyState title="This list is empty" body={isOwner ? "Search above to add films." : "The creator hasn't added any films yet."} />
      ) : (
        <div className="flex flex-col gap-3">
          {list.items.map((item, i) => (
            <ListRow key={item.id} item={item} rank={list.isRanked ? i + 1 : undefined}>
              {isOwner && <HoldToDelete label="Hold to remove" what={item.movieTitle} onDelete={() => removeItem(item.id)} />}
            </ListRow>
          ))}
        </div>
      )}
    </div>
  );
}
