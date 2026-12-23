import Link from "next/link";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { getServerSession } from "@/lib/get-session";
import { reviewInclude } from "@/lib/reviews";
import Avatar from "@/components/ui/Avatar";
import EditProfile from "@/components/profile/EditProfile";
import FollowButton from "@/components/profile/FollowButton";
import LogButton from "@/components/reviews/LogButton";
import RatingHistogram from "@/components/films/RatingHistogram";
import { ReviewCard } from "@/components/reviews/ReviewCard";
import TiltPoster from "@/components/ui/TiltPoster";
import { posterUrl } from "@/lib/trakt";
import { genreName } from "@/lib/genres";
import { SectionTitle, EmptyState, Pill } from "@/components/ui/UI";

export const dynamic = "force-dynamic";

export default async function ProfilePage({
  params,
}: {
  params: Promise<{ username: string }>;
}) {
  const user = await prisma.user.findUnique({
    where: { username: (await params).username },
  });
  if (!user) notFound();

  const session = await getServerSession();
  const isOwner = session?.user?.id === user.id;

  const [reviews, diaryCount, watchlistCount, customLists, topMovies, topSeries, ratings, followers, following, isFollowing] =
    await Promise.all([
      prisma.review.findMany({
        where: { userId: user.id },
        orderBy: { createdAt: "desc" },
        take: 12,
        include: reviewInclude(session?.user?.id),
      }),
      prisma.diaryLog.count({ where: { userId: user.id } }),
      prisma.watchlistItem.count({ where: { userId: user.id } }),
      prisma.movieList.findMany({
        where: { userId: user.id, isPublic: true, kind: null },
        include: { _count: { select: { items: true } } },
        take: 6,
      }),
      prisma.movieList.findUnique({
        where: { userId_kind: { userId: user.id, kind: "movies" } },
        include: { items: { orderBy: { position: "asc" }, take: 5 } },
      }),
      prisma.movieList.findUnique({
        where: { userId_kind: { userId: user.id, kind: "series" } },
        include: { items: { orderBy: { position: "asc" }, take: 5 } },
      }),
      prisma.review.findMany({ where: { userId: user.id }, select: { rating: true } }),
      prisma.follow.count({ where: { followingId: user.id } }),
      prisma.follow.count({ where: { followerId: user.id } }),
      prisma.follow.count({ where: { followerId: session?.user?.id ?? "", followingId: user.id } }).then((n) => n > 0),
    ]);

  const stats: [string, number][] = [
    ["Logged", diaryCount],
    ["Reviews", ratings.length],
    ["Watchlist", watchlistCount],
    ["Followers", followers],
    ["Following", following],
  ];

  return (
    <div className="relative isolate">
      {reviews[0]?.moviePoster && (
        <div aria-hidden className="absolute inset-x-0 -top-16 -z-10 h-96 overflow-hidden opacity-25 [mask-image:linear-gradient(#000,transparent)]">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={posterUrl(reviews[0].moviePoster)} alt="" className="h-full w-full scale-125 object-cover blur-3xl" />
        </div>
      )}
      <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
        <header className="flex flex-col gap-8 lg:flex-row lg:items-end lg:justify-between">
          <div className="flex items-center gap-5">
            <span className="coin-scene"><Avatar user={user} className="coin h-24 w-24 text-3xl ring-1 ring-line-strong sm:h-28 sm:w-28" /></span>
            <div className="min-w-0">
              <h1 className="page-title break-words">{user.name}</h1>
              <p className="mt-1 text-smoke">@{user.username}</p>
            </div>
          </div>
          <dl className="flex flex-wrap gap-x-7 gap-y-4">
            {stats.map(([label, value]) => (
              <div key={label} className="flex flex-col-reverse">
                <dt className="text-xs text-smoke">{label}</dt>
                <dd className="font-marquee text-4xl leading-none text-bone">{value}</dd>
              </div>
            ))}
          </dl>
        </header>

        <div className="mt-6 max-w-[65ch]">
          {user.bio ? <p className="whitespace-pre-line break-words leading-relaxed text-bone/85">{user.bio}</p> : isOwner && <p className="text-smoke">No bio yet. Tell people what you love watching.</p>}
          {user.favoriteGenre && <p className="mt-3 flex items-center gap-2 text-sm text-smoke">Favourite genre <Pill>{genreName(user.favoriteGenre)}</Pill></p>}
        </div>
        <div className="mt-6">
          {isOwner ? (
            <EditProfile profile={{ name: user.name, bio: user.bio, favoriteGenre: user.favoriteGenre, image: user.image }} />
          ) : (
            <FollowButton username={user.username} following={isFollowing} />
          )}
        </div>

        <div className="mt-14 grid gap-12 lg:grid-cols-[minmax(0,1fr)_300px]">
          <div className="min-w-0">
            <TopListSection title="Top films" emptyBody="No films ranked yet." list={topMovies} editHref={isOwner ? "/top/movies" : undefined} />
            <TopListSection title="Top series" emptyBody="No series ranked yet." list={topSeries} editHref={isOwner ? "/top/series" : undefined} />
            <SectionTitle>Recent reviews</SectionTitle>
            {reviews.length === 0 ? (
              <EmptyState title="Nothing logged yet" body={isOwner ? "Log a film and it will appear here." : undefined} action={isOwner ? <LogButton /> : undefined} />
            ) : (
              <div className="flex flex-col gap-4">
                {reviews.map((r) => <ReviewCard key={r.id} review={r} showMovie />)}
              </div>
            )}
          </div>

          <aside className="flex flex-col gap-10">
            {ratings.length > 0 && (
              <section>
                <SectionTitle>Ratings</SectionTitle>
                <RatingHistogram ratings={ratings.map((r) => r.rating)} />
              </section>
            )}
            {customLists.length > 0 && (
              <section>
                <SectionTitle>Lists</SectionTitle>
                <ul className="divide-y divide-line">
                  {customLists.map((list) => (
                    <li key={list.id}>
                      <Link href={`/lists/${list.id}`} className="flex items-baseline justify-between gap-4 py-3 text-bone transition-colors hover:text-accent-soft">
                        <span className="truncate text-sm font-medium">{list.title}</span>
                        <span className="shrink-0 text-xs tabular-nums text-smoke">{list._count.items}</span>
                      </Link>
                    </li>
                  ))}
                </ul>
              </section>
            )}
          </aside>
        </div>
      </div>
    </div>
  );
}

function TopListSection({
  title,
  emptyBody,
  editHref,
  list,
}: {
  title: string;
  emptyBody: string;
  editHref?: string;
  list: {
    items: {
      id: string;
      imdbId: string;
      movieTitle: string;
      moviePoster: string | null;
    }[];
  } | null;
}) {
  const items = list?.items ?? [];
  return (
    <section className="mb-12">
      <div className="flex items-start justify-between">
        <SectionTitle>{title}</SectionTitle>
        {editHref && (
          <Link href={editHref} className="text-sm leading-7 text-smoke transition-colors hover:text-bone">
            {items.length === 0 ? "Rank your favourites" : "Edit ranking"}
          </Link>
        )}
      </div>
      {items.length === 0 ? (
        <p className="text-sm text-smoke">{emptyBody}</p>
      ) : (
        <ol className="grid grid-cols-5 gap-3 sm:gap-4">
          {items.map((item, i) => (
            <li key={item.id}>
              <Link href={`/movie/${item.imdbId}`} className="block rounded-lg">
                <TiltPoster poster={item.moviePoster} title={item.movieTitle}>
                  <span className="absolute -bottom-2 -left-1 font-marquee text-5xl leading-none text-bone [text-shadow:0_2px_12px_#000] [transform:translateZ(28px)]">{i + 1}</span>
                </TiltPoster>
              </Link>
            </li>
          ))}
        </ol>
      )}
    </section>
  );
}
