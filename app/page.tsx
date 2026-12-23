import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { getServerSession } from "@/lib/get-session";
import { browse, getNowShowing } from "@/lib/trakt";
import { getPuzzle, getState } from "@/lib/guess";
import { reviewInclude } from "@/lib/reviews";
import ActivityCard from "@/components/reviews/ActivityCard";
import HomeCinema from "@/components/cinema/HomeCinema";
import HeroCarousel from "@/components/films/HeroCarousel";
import LogButton from "@/components/reviews/LogButton";
import Reveal from "@/components/ui/Reveal";
import { ReviewCard } from "@/components/reviews/ReviewCard";
import Shelf from "@/components/films/Shelf";
import { EmptyState } from "@/components/ui/UI";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const session = await getServerSession();
  const viewerId = session?.user?.id;
  const include = reviewInclude(viewerId);

  const following = viewerId
    ? (await prisma.follow.findMany({ where: { followerId: viewerId }, select: { followingId: true } })).map((f) => f.followingId)
    : [];

  const [trending, nowShowing, shows, recent, friends, popular, puzzle] = await Promise.all([
    browse({ sort: "trending", limit: 24 }).catch(() => []),
    getNowShowing(11).catch(() => []), // the carousel shows the first 11
    browse({ kind: "shows", sort: "trending", limit: 18 }).catch(() => []),
    prisma.review.findMany({ take: 6, orderBy: { createdAt: "desc" }, include }),
    following.length
      ? prisma.review.findMany({ take: 6, where: { userId: { in: following } }, orderBy: { createdAt: "desc" }, include })
      : [],
    prisma.review.findMany({
      take: 4,
      where: { body: { not: "" } },
      orderBy: [{ likes: { _count: "desc" } }, { createdAt: "desc" }],
      include,
    }),
    getPuzzle().catch((err) => {
      console.error("Daily guess:", err);
      return null;
    }),
  ]);
  const game = puzzle && (await getState(puzzle, viewerId));
  const activity = friends.length ? friends : recent;

  return (
    <div>
      <section className="relative isolate pt-10 sm:pt-14">
        <div className="mx-auto max-w-4xl px-4 text-center sm:px-6">
          <h1 className="font-marquee text-[clamp(3rem,8vw,5.5rem)] leading-[0.92] text-bone [text-wrap:balance]">
            {session?.user ? `What did you watch, ${session.user.name.split(" ")[0]}?` : "Every film leaves a mark. Keep yours."}
          </h1>
          {!session?.user && (
            <p className="mx-auto mt-4 max-w-[52ch] text-lg text-smoke">
              Log what you watch, rate it, and argue about the ending with people who saw it too.
            </p>
          )}
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            {session?.user ? (
              <>
                <LogButton />
                <Link href="/diary" className="btn btn-ghost">Open your diary</Link>
              </>
            ) : (
              <>
                <Link href="/sign-up" className="btn btn-primary">Start your diary</Link>
                <Link href="/films" className="btn btn-ghost">Browse films</Link>
              </>
            )}
          </div>
        </div>
        <div className="mt-6">
          <HeroCarousel movies={trending.slice(0, 11)} />
        </div>
      </section>

      <div className="mx-auto mt-20 flex max-w-6xl flex-col gap-16 px-4 sm:px-6">
        <section>
          <div className="mb-6 flex items-center justify-between gap-4 border-b border-line pb-3">
            <h2 className="text-xl font-semibold text-bone">{friends.length ? "From people you follow" : "Just logged on Rewatched"}</h2>
            {session?.user && (
              <Link href={`/profile/${(session.user as any).username}`} className="text-sm text-smoke transition-colors hover:text-bone">Your activity</Link>
            )}
          </div>
          {activity.length === 0 ? (
            <EmptyState title="The first review is yours to write" body="Films show up here as soon as someone logs them." action={<LogButton />} />
          ) : (
            <Reveal className="grid grid-cols-3 gap-x-4 gap-y-8 sm:gap-x-5 lg:grid-cols-6">
              {activity.map((r) => <ActivityCard key={r.id} review={r} />)}
            </Reveal>
          )}
        </section>

        {game && (
          <Link href="/guess" className="group flex items-center gap-6 overflow-hidden rounded-2xl border border-line bg-reel p-5 transition-colors hover:border-marquee/50 sm:gap-10 sm:p-8">
            <span className="w-24 shrink-0 [perspective:700px] sm:w-36">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={game.answer?.poster ?? `/api/guess/poster?day=${game.day}&n=${game.guesses.length}`}
                alt=""
                className={`aspect-[2/3] w-full rounded-lg shadow-2xl transition-transform duration-500 [transform:rotateY(24deg)_rotateX(6deg)] group-hover:[transform:rotateY(0)] ${game.done ? "object-cover" : "[image-rendering:pixelated]"}`}
              />
            </span>
            <span className="min-w-0">
              <span className="block font-marquee text-4xl leading-[0.95] text-bone sm:text-6xl">{game.done ? (game.solved ? "You got it" : "Tomorrow, then") : "Name today's film"}</span>
              <span className="mt-3 block max-w-[46ch] text-smoke">
                {game.done
                  ? `It was ${game.answer!.title}. ${game.stats.streak > 0 ? `Your streak is ${game.stats.streak} ${game.stats.streak === 1 ? "day" : "days"}.` : "A new film arrives at midnight UTC."}`
                  : "Six guesses. The poster gets sharper with every miss."}
              </span>
              <span className="btn btn-primary mt-5">{game.done ? "See your result" : game.guesses.length ? "Keep guessing" : "Play"}</span>
            </span>
          </Link>
        )}

        {nowShowing.length >= 4 && (
          <section>
            <div className="flex items-center justify-between border-b border-line pb-3">
              <h2 className="text-xl font-semibold text-bone">Now showing</h2>
              <Link href="/films" className="text-sm text-smoke transition-colors hover:text-bone">See all</Link>
            </div>
            <HomeCinema movies={nowShowing} />
          </section>
        )}

        {popular.length > 0 && (
          <section>
            <h2 className="mb-6 border-b border-line pb-3 text-xl font-semibold text-bone">Popular reviews</h2>
            <Reveal className="grid gap-4 lg:grid-cols-2">
              {popular.map((r) => <ReviewCard key={r.id} review={r} showMovie />)}
            </Reveal>
          </section>
        )}

        <Shelf title="Trending series" movies={shows} action={<Link href="/films?kind=shows" className="px-2 text-sm text-smoke transition-colors hover:text-bone">See all</Link>} />

      </div>
    </div>
  );
}
