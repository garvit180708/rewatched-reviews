"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Heart } from "lucide-react";
import { useSession } from "@/lib/auth-client";

export default function LikeButton({ reviewId, count, liked }: { reviewId: string; count: number; liked: boolean }) {
  const router = useRouter();
  const { data: session } = useSession();
  const [state, setState] = useState({ count, liked });
  const [busy, setBusy] = useState(false);

  async function toggle() {
    if (!session?.user) return router.push("/sign-in");
    if (busy) return;
    const before = state;
    setBusy(true);
    setState({ liked: !before.liked, count: before.count + (before.liked ? -1 : 1) });
    const res = await fetch(`/api/reviews/${reviewId}/like`, { method: "POST" }).catch(() => null);
    if (!res?.ok) setState(before);
    setBusy(false);
  }

  return (
    <button
      type="button"
      onClick={toggle}
      aria-pressed={state.liked}
      aria-label={`Like this review, ${state.count} ${state.count === 1 ? "like" : "likes"}`}
      className={`-ml-2 inline-flex h-10 items-center gap-1.5 rounded-lg px-2 text-sm tabular-nums transition-colors hover:text-bone ${state.liked ? "text-accent-soft" : "text-smoke"}`}
    >
      <Heart key={String(state.liked)} size={16} aria-hidden fill={state.liked ? "currentColor" : "none"} className={state.liked ? "heart-pop" : ""} />
      {state.count}
    </button>
  );
}
