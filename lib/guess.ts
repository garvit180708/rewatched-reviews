import { randomInt } from "crypto";
import { Prisma, type DailyPuzzle } from "@prisma/client";
import { GUESS_FILMS } from "@/lib/famous-films";
import { prisma } from "@/lib/prisma";
import { getMovieById } from "@/lib/trakt";

export const MAX_GUESSES = 6;
/** Poster width in pixels after 0, 1, 2… misses. Must be listed in next.config.mjs. */
export const POSTER_WIDTHS = [8, 12, 16, 24, 32, 48];

/** A skipped turn has no imdbId. */
export type Guess = { imdbId?: string; title?: string; year?: string; hint?: "earlier" | "later" | "same" };
export type Hint = { label: string; value: string };
export type GameState = {
  day: string;
  guesses: Guess[];
  hints: Hint[];
  done: boolean;
  solved: boolean;
  /** Only sent once the game is over. */
  answer: { imdbId: string; title: string; year: string; poster: string } | null;
  stats: { played: number; wins: number; streak: number; best: number };
};

/** Everyone gets the same film; it changes at midnight UTC. */
export const today = () => new Date().toISOString().slice(0, 10);
const shift = (day: string, by: number) => new Date(Date.parse(day) + by * 86_400_000).toISOString().slice(0, 10);

/** Today's film, chosen at random the first time anyone asks for it. */
export async function getPuzzle(): Promise<DailyPuzzle | null> {
  const day = today();
  const existing = await prisma.dailyPuzzle.findUnique({ where: { day } });
  if (existing) return existing;

  // Leaving out the last 90 days keeps at least ten films to draw from.
  const recent = await prisma.dailyPuzzle.findMany({ orderBy: { day: "desc" }, take: 90, select: { imdbId: true } });
  const used = new Set(recent.map((p) => p.imdbId));
  const pool = GUESS_FILMS.filter((id) => !used.has(id));
  for (let attempt = 0; attempt < 4 && pool.length > 0; attempt++) {
    const [imdbId] = pool.splice(randomInt(pool.length), 1);
    const film = await getMovieById(imdbId).catch(() => null);
    if (film?.Response !== "True" || film.Poster === "N/A") continue;
    // One is revealed after each miss, from vague to generous.
    const hints: Hint[] = [
      { label: "Genre", value: film.Genre },
      { label: "Released", value: film.Year },
      { label: "Director", value: film.Director },
      film.Tagline ? { label: "Tagline", value: film.Tagline } : { label: "Runtime", value: film.Runtime },
      { label: "Starring", value: film.Cast[0]?.name || film.Actors },
    ];
    try {
      return await prisma.dailyPuzzle.create({
        data: { day, imdbId, title: film.Title, year: film.Year, poster: film.Poster, hints: JSON.stringify(hints) },
      });
    } catch (err) {
      // Someone else's first visit picked today's film a moment earlier.
      if (err instanceof Prisma.PrismaClientKnownRequestError && err.code === "P2002") {
        return prisma.dailyPuzzle.findUnique({ where: { day } });
      }
      throw err;
    }
  }
  return null;
}

function streaks(solvedDays: string[], day: string) {
  const solved = new Set(solvedDays);
  let streak = 0;
  // Today still counts as open, so an unplayed day doesn't break the streak yet.
  for (let d = solved.has(day) ? day : shift(day, -1); solved.has(d); d = shift(d, -1)) streak++;
  let best = 0;
  for (const start of solvedDays) {
    if (solved.has(shift(start, -1))) continue;
    let run = 0;
    for (let d = start; solved.has(d); d = shift(d, 1)) run++;
    best = Math.max(best, run);
  }
  return { streak, best };
}

export async function getState(puzzle: DailyPuzzle, userId?: string): Promise<GameState> {
  const plays = userId ? await prisma.guessPlay.findMany({ where: { userId } }) : [];
  const play = plays.find((p) => p.day === puzzle.day);
  const finished = plays.filter((p) => p.finishedAt);
  const solvedDays = finished.filter((p) => p.solved).map((p) => p.day);
  const done = Boolean(play?.finishedAt);
  return {
    day: puzzle.day,
    guesses: play ? JSON.parse(play.guesses) : [],
    hints: (JSON.parse(puzzle.hints) as Hint[]).slice(0, done ? undefined : play?.tries ?? 0),
    done,
    solved: play?.solved ?? false,
    answer: done ? { imdbId: puzzle.imdbId, title: puzzle.title, year: puzzle.year, poster: puzzle.poster } : null,
    stats: { played: finished.length, wins: solvedDays.length, ...streaks(solvedDays, puzzle.day) },
  };
}

/** Records one turn. Returns an error message, or null when it counted. */
export async function takeTurn(puzzle: DailyPuzzle, userId: string, guess: Guess): Promise<string | null> {
  const key = { userId_day: { userId, day: puzzle.day } };
  const play = await prisma.guessPlay.upsert({ where: key, create: { userId, day: puzzle.day }, update: {} });
  if (play.finishedAt) return "You've already finished today's film.";

  const guesses: Guess[] = JSON.parse(play.guesses);
  if (guess.imdbId && guesses.some((g) => g.imdbId === guess.imdbId)) return "You've already tried that one.";
  const solved = guess.imdbId === puzzle.imdbId;
  if (guess.imdbId && !solved && Number(guess.year) && Number(puzzle.year)) {
    const gap = Number(puzzle.year) - Number(guess.year);
    guess.hint = gap === 0 ? "same" : gap > 0 ? "later" : "earlier";
  }
  guesses.push(guess);

  // Matching on `tries` means two turns sent at once can't both count.
  const { count } = await prisma.guessPlay.updateMany({
    where: { id: play.id, tries: play.tries, finishedAt: null },
    data: {
      guesses: JSON.stringify(guesses),
      tries: guesses.length,
      solved,
      finishedAt: solved || guesses.length >= MAX_GUESSES ? new Date() : null,
    },
  });
  return count === 1 ? null : "That was sent twice. Try again.";
}

export type Leader = { username: string; name: string; image: string | null; points: number; wins: number };

/** The last seven days: six points for a first-guess win, down to one for the sixth. */
export async function getLeaders(day = today()): Promise<Leader[]> {
  const plays = await prisma.guessPlay.findMany({
    where: { solved: true, day: { gte: shift(day, -6) } },
    select: { userId: true, tries: true },
  });
  const totals = new Map<string, { points: number; wins: number }>();
  for (const p of plays) {
    const t = totals.get(p.userId) ?? { points: 0, wins: 0 };
    totals.set(p.userId, { points: t.points + MAX_GUESSES + 1 - p.tries, wins: t.wins + 1 });
  }
  const top = Array.from(totals).sort(([, a], [, b]) => b.points - a.points || a.wins - b.wins).slice(0, 10);
  const users = await prisma.user.findMany({ where: { id: { in: top.map(([id]) => id) } }, select: { id: true, username: true, name: true, image: true } });
  return top.flatMap(([id, t]) => {
    const u = users.find((x) => x.id === id);
    return u ? [{ username: u.username, name: u.name, image: u.image, ...t }] : [];
  });
}
