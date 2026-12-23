"use client";

import { useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { PenLine } from "lucide-react";
import AvatarUpload from "@/components/profile/AvatarUpload";
import { GENRES, genreName } from "@/lib/genres";

const MAX_BIO = 300;
type Profile = { name: string; bio: string; favoriteGenre: string; image: string | null };

export default function EditProfile({ profile }: { profile: Profile }) {
  const router = useRouter();
  const dialog = useRef<HTMLDialogElement>(null);
  const [form, setForm] = useState(profile);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  function open() {
    setForm(profile);
    setError("");
    dialog.current?.showModal();
  }

  async function save(e: React.FormEvent) {
    e.preventDefault();
    if (!form.name.trim()) return setError("Add a name.");
    setSaving(true);
    const res = await fetch("/api/profile", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name: form.name, bio: form.bio, favoriteGenre: form.favoriteGenre }),
    }).catch(() => null);
    setSaving(false);
    if (!res?.ok) return setError("Couldn't save your profile. Try again.");
    dialog.current?.close();
    router.refresh();
  }

  return (
    <>
      <button type="button" onClick={open} className="btn btn-ghost"><PenLine size={16} aria-hidden /> Edit profile</button>
      <dialog
        ref={dialog}
        aria-labelledby="edit-profile"
        onClick={(e) => e.target === dialog.current && dialog.current.close()}
        className="m-auto w-[min(520px,calc(100vw-2rem))] rounded-2xl border border-line-strong bg-reel p-0 text-bone shadow-2xl"
      >
        <form onSubmit={save} className="flex flex-col gap-5 p-6">
          <h2 id="edit-profile" className="text-xl font-semibold">Edit profile</h2>
          <div>
            <p className="mb-2 text-sm font-medium">Picture</p>
            <AvatarUpload currentImage={profile.image} />
          </div>
          <label className="text-sm font-medium">
            Name
            <input value={form.name} maxLength={60} onChange={(e) => setForm({ ...form, name: e.target.value })} className="field mt-2 font-normal" />
          </label>
          <label className="text-sm font-medium">
            <span className="flex justify-between">Bio <span className="font-normal tabular-nums text-smoke">{form.bio.length}/{MAX_BIO}</span></span>
            <textarea value={form.bio} maxLength={MAX_BIO} rows={4} placeholder="What do you watch, and what do you never shut up about?" onChange={(e) => setForm({ ...form, bio: e.target.value })} className="field mt-2 font-normal" />
          </label>
          <label className="text-sm font-medium">
            Favourite genre (optional)
            <select value={form.favoriteGenre} onChange={(e) => setForm({ ...form, favoriteGenre: e.target.value })} className="field mt-2 font-normal">
              <option value="">None</option>
              {GENRES.map((g) => <option key={g} value={g}>{genreName(g)}</option>)}
            </select>
          </label>
          {error && <p role="alert" className="text-sm text-accent-soft">{error}</p>}
          <div className="flex justify-end gap-3">
            <button type="button" onClick={() => dialog.current?.close()} className="btn btn-ghost">Cancel</button>
            <button type="submit" disabled={saving} className="btn btn-primary">{saving ? "Saving…" : "Save profile"}</button>
          </div>
        </form>
      </dialog>
    </>
  );
}
