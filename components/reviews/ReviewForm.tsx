"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { EyeOff, Repeat2 } from "lucide-react";
import HoldToDelete from "@/components/ui/HoldToDelete";
import { StarDisplay, StarInput } from "@/components/reviews/StarRating";
import { useSession } from "@/lib/auth-client";
import TiltPoster from "@/components/ui/TiltPoster";
import DimmerLever from "@/components/cinema/DimmerLever";
import { celebrateLog } from "@/components/cinema/LogCelebration";

/** A day in the viewer's own timezone, as YYYY-MM-DD. */
function localDay(daysAgo = 0) {
  const d = new Date();
  d.setDate(d.getDate() - daysAgo);
  return d.toLocaleDateString("en-CA");
}

const VERDICTS = ["", "Awful", "Not for me", "It was fine", "Really good", "All-time favourite"];
const chip = "inline-flex h-10 cursor-pointer items-center gap-2 rounded-lg border px-3 text-sm transition-colors";
const chipOff = "border-line-strong text-smoke hover:border-ash hover:text-bone";
const chipOn = "border-marquee/60 bg-marquee/10 text-marquee";

/** A log the viewer already saved for this title. `url` deletes it. */
export type SavedLog = { url: string; rating: number | null; body: string; date: string };

export default function ReviewForm({
  imdbId,
  movieTitle,
  moviePoster,
  movieYear,
  tint,
  logs,
}: {
  imdbId: string;
  movieTitle: string;
  moviePoster?: string | null;
  movieYear?: string | null;
  /** The poster's main colour, used to light the card. */
  tint?: string | null;
  logs: SavedLog[];
}) {
  const router = useRouter();
  const { data: session } = useSession();
  const [rating, setRating] = useState(0);
  const [body, setBody] = useState("");
  const [containsSpoilers, setContainsSpoilers] = useState(false);
  const [rewatch, setRewatch] = useState(false);
  const [watchedOn, setWatchedOn] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const day = watchedOn || localDay();

  if (!session?.user) {
    return (
      <div className="rounded-xl border border-dashed border-line-strong bg-reel/50 p-8 text-center">
        <p className="mb-5 text-smoke">Sign in to rate this and add it to your diary.</p>
        <Link href="/sign-in" className="btn btn-primary">Sign in</Link>
      </div>
    );
  }

  async function submit() {
    if (submitting) return;
    if (rating === 0) {
      setError("Pick a star rating first.");
      return;
    }
    setSubmitting(true);
    setError(null);

    const res = await fetch("/api/reviews", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        imdbId,
        movieTitle,
        moviePoster,
        movieYear,
        rating,
        body,
        containsSpoilers,
        rewatch,
        watchedOn: day,
      }),
    });

    setSubmitting(false);
    if (res.status === 409) {
      setError("You've already logged this title.");
      router.refresh();
      return;
    }
    if (!res.ok) {
      setError("Couldn't save your review. Try again.");
      return;
    }

    setBody("");
    setRating(0);
    celebrateLog(movieTitle);
    router.refresh();
  }

  async function remove(url: string) {
    setError(null);
    const res = await fetch(url, { method: "DELETE" }).catch(() => null);
    if (!res?.ok) setError("Couldn't delete your log. Try again.");
    router.refresh();
  }

  // One log per title: once it exists, it takes the form's place.
  if (logs.length > 0) {
    return (
      <div className="flex flex-col gap-3">
        {logs.map((log) => (
          <div key={log.url} className="flex flex-wrap items-center gap-4 rounded-xl border border-line bg-reel p-5">
            <div className="min-w-0 flex-1 basis-60">
              {log.rating != null && <StarDisplay rating={log.rating} size={24} />}
              {log.body && <p className="mt-2 line-clamp-3 break-words text-sm text-bone/85">{log.body}</p>}
              <p className="mt-2 text-sm text-smoke">
                Logged {new Date(log.date).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" })}. To log it again, delete this first.
              </p>
            </div>
            <HoldToDelete what={`your rating, review and diary entry for ${movieTitle}`} onDelete={() => remove(log.url)} />
          </div>
        ))}
        {error && <p role="alert" className="text-sm text-accent-soft">{error}</p>}
      </div>
    );
  }

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        submit();
      }}
      className="relative isolate overflow-hidden rounded-2xl border border-line bg-reel p-5 sm:p-7"
    >
      <span aria-hidden className="absolute -left-24 -top-24 -z-10 h-80 w-80 rounded-full opacity-35 blur-[90px]" style={{ backgroundColor: tint ?? "#B81D24" }} />
      <div className="flex gap-7">
        <div className="hidden w-40 shrink-0 md:block">
          <TiltPoster poster={moviePoster} title={movieTitle} tint={tint}>
            {rating > 0 && (
              <span key={rating} className="absolute -bottom-3 -right-3 [transform:translateZ(40px)]">
                <span className="flex h-16 w-16 animate-stamp items-center justify-center rounded-full bg-marquee font-marquee text-3xl leading-none text-ink shadow-xl">{rating}</span>
              </span>
            )}
          </TiltPoster>
        </div>

        <div className="min-w-0 flex-1">
          <p className="text-sm font-medium text-bone">Your rating</p>
          <div className="mt-1 flex min-h-12 flex-wrap items-center gap-x-4">
            <StarInput
              value={rating}
              onChange={(stars) => {
                setRating(stars);
                setError(null);
              }}
            />
            <span aria-live="polite" className="text-sm text-smoke">{rating ? VERDICTS[Math.max(1, Math.floor(rating))] : "Tap a star. Halves count."}</span>
          </div>

          <textarea
            value={body}
            onChange={(e) => setBody(e.target.value)}
            placeholder="What stayed with you? (optional)"
            aria-label="Review"
            maxLength={5000}
            rows={4}
            className="field mt-4 !bg-void/70"
          />

          <fieldset className="mt-4 flex flex-wrap items-center gap-2">
            <legend className="mb-2 text-sm font-medium text-bone">Watched on</legend>
            {[["Today", 0], ["Yesterday", 1]].map(([label, ago]) => {
              const on = day === localDay(ago as number);
              return (
                <button key={label} type="button" aria-pressed={on} onClick={() => setWatchedOn(localDay(ago as number))} className={`${chip} ${on ? chipOn : chipOff}`}>
                  {label}
                </button>
              );
            })}
            <input type="date" aria-label="Another day" value={day} max={localDay()} onChange={(e) => setWatchedOn(e.target.value)} className="field !h-10 !w-auto !bg-void/70 !py-1.5" />
          </fieldset>

          <div className="mt-4 flex flex-wrap gap-2">
            <button type="button" aria-pressed={rewatch} onClick={() => setRewatch((v) => !v)} className={`${chip} ${rewatch ? chipOn : chipOff}`}>
              <Repeat2 size={16} aria-hidden /> Rewatch
            </button>
            <button type="button" aria-pressed={containsSpoilers} onClick={() => setContainsSpoilers((v) => !v)} className={`${chip} ${containsSpoilers ? chipOn : chipOff}`}>
              <EyeOff size={16} aria-hidden /> Contains spoilers
            </button>
          </div>

          {error && <p role="alert" className="mt-4 text-sm text-accent-soft">{error}</p>}

          <button type="submit" disabled={submitting} className="btn btn-primary mt-6 w-full sm:w-auto">
            {submitting ? "Saving…" : "Save to diary"}
          </button>
        </div>

        <div className="hidden shrink-0 flex-col items-center pr-2 sm:flex">
          <DimmerLever onPull={submit} ready={rating > 0} label="Slide the dimmer down to log your review" />
          <p className="mt-6 text-center text-xs text-smoke">{rating ? "Slide down to log" : "Rate it first"}</p>
        </div>
      </div>
    </form>
  );
}
