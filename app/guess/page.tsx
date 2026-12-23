import { getServerSession } from "@/lib/get-session";
import { getLeaders, getPuzzle, getState } from "@/lib/guess";
import GuessGame from "@/components/guess/GuessGame";
import GuessLeaders from "@/components/guess/GuessLeaders";
import { EmptyState, SectionTitle } from "@/components/ui/UI";

export const dynamic = "force-dynamic";
export const metadata = { title: "Daily guess", description: "One hidden film a day. Name it in six guesses." };

export default async function GuessPage() {
  const [session, puzzle, leaders] = await Promise.all([getServerSession(), getPuzzle().catch((err) => {
      console.error("Daily guess:", err);
      return null;
    }), getLeaders()]);
  const state = puzzle && (await getState(puzzle, session?.user?.id));

  return (
    // Clipped so the confetti can't widen the page on phones.
    <div className="overflow-x-clip">
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
      <SectionTitle page subtitle="One hidden film a day, the same for everyone. Each miss sharpens the poster and unlocks a hint.">Daily guess</SectionTitle>

      {state ? (
        <GuessGame key={state.day} initial={state} initialLeaders={leaders} me={(session?.user as any)?.username} />
      ) : (
        <>
          <EmptyState title="Today's film isn't ready" body="Trakt isn't responding. Try again in a moment." />
          <GuessLeaders leaders={leaders} />
        </>
      )}
    </div>
    </div>
  );
}
