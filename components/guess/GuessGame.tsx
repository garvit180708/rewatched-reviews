"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { ArrowDown, ArrowUp, Check, Lock, Share2, SkipForward, X } from "lucide-react";
import FilmPicker, { type PickedFilm } from "@/components/guess/FilmPicker";
import GuessLeaders from "@/components/guess/GuessLeaders";
import ThumbButton from "@/components/films/ThumbButton";
import TiltPoster from "@/components/ui/TiltPoster";
import type { GameState, Guess, Leader } from "@/lib/guess";

const MAX = 6;
const PIECES = Array.from({ length: 28 }, (_, i) => i);

export default function GuessGame({ initial, initialLeaders, me }: { initial: GameState; initialLeaders: Leader[]; me?: string }) {
  const reduced = useReducedMotion();
  const [game, setGame] = useState(initial);
  const [leaders, setLeaders] = useState(initialLeaders);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [party, setParty] = useState(false);
  const [copied, setCopied] = useState(false);
  const tries = game.guesses.length;

  async function turn(film?: PickedFilm) {
    if (busy) return;
    setBusy(true);
    setError("");
    const res = await fetch("/api/guess", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ day: game.day, guess: film }),
    }).catch(() => null);
    const data = await res?.json().catch(() => null);
    setBusy(false);
    if (!res?.ok || !data) return setError(data?.error ?? "That didn't send. Try again.");
    setGame(data.state);
    if (data.state.done) {
      setParty(data.state.solved);
      // Sent along with the last guess: refreshing the page would cut the reveal short.
      setLeaders(data.leaders);
    }
  }

  async function share() {
    const squares = game.guesses.map((g, i) => (game.solved && i === tries - 1 ? "🟩" : g.imdbId ? "🟥" : "⬛")).join("");
    const text = `Rewatched daily guess ${game.day}: ${game.solved ? tries : "X"}/${MAX}\n${squares}`;
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setError("Your browser blocked copying.");
    }
  }

  return (
    <>
    <div className="grid gap-10 lg:grid-cols-[380px_minmax(0,1fr)] lg:gap-14">
      {/* The screen: turns over to a sharper poster after each miss, then to the real one. */}
      <div className="relative isolate mx-auto w-full max-w-[300px] lg:max-w-none">
        <div aria-hidden className="pointer-events-none absolute inset-6 -z-10 rounded-full bg-marquee opacity-25 blur-[80px]" />
        <div className="[perspective:1200px]">
          <motion.div
            key={game.done ? "answer" : tries}
            initial={reduced || (tries === initial.guesses.length && game === initial) ? false : { rotateY: game.done ? -540 : -180, scale: 0.86 }}
            animate={{ rotateY: 0, scale: 1 }}
            transition={{ duration: game.done ? 1.3 : 0.7, ease: [0.16, 1, 0.3, 1] }}
          >
            {game.answer ? (
              <TiltPoster poster={game.answer.poster} title={game.answer.title} eager />
            ) : (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={`/api/guess/poster?day=${game.day}&n=${tries}`}
                alt={`Today's hidden film, ${tries === 0 ? "heavily" : "partly"} pixelated`}
                className="aspect-[2/3] w-full rounded-xl bg-reel shadow-[0_0_0_1px_rgb(255_255_255/0.12),0_40px_70px_-20px_#000] [image-rendering:pixelated]"
              />
            )}
          </motion.div>
        </div>
        {party && !reduced && (
          <div aria-hidden className="pointer-events-none absolute inset-0 [perspective:700px]">
            {PIECES.map((i) => (
              <span
                key={i}
                className="confetti absolute left-1/2 top-1/2 h-4 w-2.5 rounded-sm"
                style={{
                  backgroundColor: ["#F59E0B", "#B81D24", "#FEF3C7"][i % 3],
                  animationDelay: `${700 + (i % 7) * 40}ms`,
                  "--x": `${Math.cos(i * 2.4) * (120 + (i % 5) * 34)}px`,
                  "--y": `${Math.sin(i * 2.4) * (140 + (i % 4) * 40)}px`,
                  "--r": `${360 + i * 47}deg`,
                } as React.CSSProperties}
              />
            ))}
          </div>
        )}
      </div>

      <div className="min-w-0">
        <div aria-live="polite">
          {game.answer ? (
            <>
              <p className="text-smoke">{game.solved ? (tries === 1 ? "First guess. Show-off." : `Solved in ${tries} guesses. It was`) : "Not this time. It was"}</p>
              <h2 className="mt-1 font-marquee text-5xl leading-[0.95] text-bone sm:text-6xl">{game.answer.title}</h2>
              <p className="mt-2 text-smoke">{game.answer.year}</p>
              <div className="mt-6 flex flex-wrap gap-3">
                <Link href={`/movie/${game.answer.imdbId}`} className="btn btn-primary">See the film</Link>
                <ThumbButton film={{ imdbId: game.answer.imdbId, movieTitle: game.answer.title, moviePoster: game.answer.poster, movieYear: game.answer.year }} />
                <button type="button" onClick={share} className="btn btn-ghost">
                  {copied ? <Check size={16} aria-hidden /> : <Share2 size={16} aria-hidden />} {copied ? "Copied" : "Copy result"}
                </button>
              </div>
              <NextFilm />
            </>
          ) : (
            <h2 className="text-xl font-semibold text-bone">{tries === 0 ? "What film is this?" : `${MAX - tries} ${MAX - tries === 1 ? "guess" : "guesses"} left`}</h2>
          )}
        </div>

        {!game.done &&
          (me ? (
            <div className="mt-4 flex flex-wrap gap-3">
              <FilmPicker disabled={busy} onPick={turn} />
              <button type="button" disabled={busy} onClick={() => turn()} className="btn btn-ghost !h-12"><SkipForward size={16} aria-hidden /> Skip</button>
            </div>
          ) : (
            <div className="mt-4 rounded-xl border border-line bg-reel p-5">
              <p className="text-smoke">Sign in to guess, keep a streak and join the leaderboard.</p>
              <Link href="/sign-in" className="btn btn-primary mt-4">Sign in to play</Link>
            </div>
          ))}
        {error && <p role="alert" className="mt-3 text-sm text-accent-soft">{error}</p>}

        <ol aria-label="Your guesses" className="mt-6 grid gap-2 [perspective:900px]">
          {Array.from({ length: MAX }, (_, i) => <GuessRow key={`${i}-${Boolean(game.guesses[i])}`} n={i + 1} guess={game.guesses[i]} won={game.solved && i === tries - 1} />)}
        </ol>

        <h3 className="mb-3 mt-8 text-sm font-medium text-bone">Hints</h3>
        <ul className="grid gap-2 sm:grid-cols-2">
          <AnimatePresence initial={false}>
            {Array.from({ length: MAX - 1 }, (_, i) => {
              const hint = game.hints[i];
              return hint ? (
                <motion.li key={hint.label} initial={reduced ? false : { opacity: 0, rotateX: -80 }} animate={{ opacity: 1, rotateX: 0 }} transition={{ duration: 0.45, delay: 0.35 }} style={{ transformPerspective: 600 }} className="rounded-lg border border-marquee/40 bg-marquee/10 px-4 py-3">
                  <span className="block text-xs text-smoke">{hint.label}</span>
                  <span className="mt-0.5 block break-words text-sm font-medium text-bone">{hint.value}</span>
                </motion.li>
              ) : (
                <li key={`locked-${i}`} className="flex items-center gap-2 rounded-lg border border-dashed border-line-strong px-4 py-3 text-sm text-ash">
                  <Lock size={14} aria-hidden /> After miss {i + 1}
                </li>
              );
            })}
          </AnimatePresence>
        </ul>

        {me && (
          <dl className="mt-8 grid grid-cols-4 gap-3">
            {([["Played", game.stats.played], ["Solved", game.stats.wins], ["Streak", game.stats.streak], ["Best streak", game.stats.best]] as const).map(([label, value]) => (
              <div key={label} className="flex flex-col-reverse">
                <dt className="text-xs text-smoke">{label}</dt>
                <dd className="font-marquee text-4xl leading-none text-bone">{value}</dd>
              </div>
            ))}
          </dl>
        )}
      </div>
    </div>
    <GuessLeaders leaders={leaders} me={me} />
    </>
  );
}

function GuessRow({ n, guess, won }: { n: number; guess?: Guess; won: boolean }) {
  if (!guess) return <li className="flex h-12 items-center rounded-lg border border-line px-4 text-sm tabular-nums text-ash">{n}</li>;
  return (
    <li className={`flex h-12 animate-flip-in items-center gap-3 rounded-lg px-4 text-sm font-medium ${won ? "bg-marquee text-ink" : "bg-curtain text-bone"}`}>
      {won ? <Check size={16} aria-label="Correct" className="shrink-0" /> : <X size={16} aria-label={guess.imdbId ? "Wrong" : "Skipped"} className="shrink-0 text-accent-soft" />}
      <span className="min-w-0 flex-1 truncate">{guess.imdbId ? `${guess.title}${guess.year ? ` (${guess.year})` : ""}` : "Skipped"}</span>
      {guess.hint && (
        <span className="flex shrink-0 items-center gap-1 text-xs font-normal text-smoke">
          {guess.hint === "later" ? <ArrowUp size={14} aria-hidden /> : guess.hint === "earlier" ? <ArrowDown size={14} aria-hidden /> : null}
          {guess.hint === "same" ? "Same year" : guess.hint === "later" ? "Answer is newer" : "Answer is older"}
        </span>
      )}
    </li>
  );
}

/** Counts down to midnight UTC. Filled in after load, as the server's clock differs. */
function NextFilm() {
  const [left, setLeft] = useState("");
  useEffect(() => {
    const tick = () => {
      const mins = Math.ceil((86_400_000 - (Date.now() % 86_400_000)) / 60_000);
      setLeft(`${Math.floor(mins / 60)}h ${mins % 60}m`);
    };
    tick();
    const t = setInterval(tick, 30_000);
    return () => clearInterval(t);
  }, []);
  return <p aria-live="off" className="mt-5 min-h-5 text-sm tabular-nums text-smoke">{left && `Next film in ${left}`}</p>;
}
