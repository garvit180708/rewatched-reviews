import { z } from "zod";
import { fail, readBody, withUser } from "@/lib/api";
import { getLeaders, getPuzzle, getState, takeTurn } from "@/lib/guess";

const schema = z.object({
  day: z.string(),
  // Left out to skip a turn.
  guess: z
    .object({ imdbId: z.string().regex(/^tt\d+$/), title: z.string().min(1).max(300), year: z.string().max(10).optional() })
    .optional(),
});

export const POST = withUser(async ({ req, userId }) => {
  const { day, guess } = await readBody(req, schema);
  const puzzle = (await getPuzzle().catch(() => null)) ?? fail(503, "Today's film isn't ready. Try again in a moment.");
  // The page was left open past midnight.
  if (day !== puzzle.day) fail(409, "A new film is out. Reload the page to play it.");

  const error = await takeTurn(puzzle, userId, guess ?? {});
  if (error) fail(409, error);

  const state = await getState(puzzle, userId);
  return { state, leaders: state.done ? await getLeaders(puzzle.day) : null };
});
