"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { UserCheck, UserPlus } from "lucide-react";

export default function FollowButton({ username, following }: { username: string; following: boolean }) {
  const router = useRouter();
  const [on, setOn] = useState(following);
  const [busy, setBusy] = useState(false);

  async function toggle() {
    setBusy(true);
    const res = await fetch("/api/follow", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ username }),
    }).catch(() => null);
    setBusy(false);
    if (res?.status === 401) return router.push("/sign-in");
    if (!res?.ok) return;
    setOn((await res.json()).following);
    router.refresh();
  }

  return (
    <button type="button" onClick={toggle} disabled={busy} aria-pressed={on} className={`btn ${on ? "btn-ghost" : "btn-primary"}`}>
      {on ? <UserCheck size={16} aria-hidden /> : <UserPlus size={16} aria-hidden />}
      {on ? "Following" : "Follow"}
    </button>
  );
}
