import Link from "next/link";
import Avatar from "@/components/ui/Avatar";
import { EmptyState, SectionTitle } from "@/components/ui/UI";
import type { Leader } from "@/lib/guess";

export default function GuessLeaders({ leaders, me }: { leaders: Leader[]; me?: string }) {
  return (
    <section className="mt-20 max-w-2xl">
      <SectionTitle subtitle="Six points for a first guess, down to one for the sixth. Last seven days.">Leaderboard</SectionTitle>
      {leaders.length === 0 ? (
        <EmptyState title="Nobody has scored this week" body="Name today's film to take first place." />
      ) : (
        <ol className="divide-y divide-line rounded-xl border border-line bg-reel">
          {leaders.map((l, i) => (
            <li key={l.username} className={l.username === me ? "bg-marquee/10" : ""}>
              <Link href={`/profile/${l.username}`} className="flex items-center gap-4 px-4 py-3 transition-colors hover:bg-curtain">
                <span className={`w-7 text-center font-marquee text-2xl leading-none ${i === 0 ? "text-marquee" : "text-smoke"}`}>{i + 1}</span>
                <Avatar user={l} className="h-9 w-9 text-sm" />
                <span className="min-w-0 flex-1 truncate text-sm font-medium text-bone">{l.name}</span>
                <span className="text-xs tabular-nums text-smoke">{l.wins} solved</span>
                <span className="w-16 text-right text-sm font-semibold tabular-nums text-bone">{l.points} {l.points === 1 ? "pt" : "pts"}</span>
              </Link>
            </li>
          ))}
        </ol>
      )}
    </section>
  );
}
