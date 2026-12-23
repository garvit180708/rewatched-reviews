import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { getServerSession } from "@/lib/get-session";
import { PosterGrid } from "@/components/films/MovieCard";
import { EmptyState, SectionTitle } from "@/components/ui/UI";

export const dynamic = "force-dynamic";
export const metadata = { title: "Liked films" };

export default async function LikedPage() {
  const session = await getServerSession();
  const films = session?.user
    ? await prisma.filmLike.findMany({ where: { userId: session.user.id }, orderBy: { createdAt: "desc" } })
    : [];

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
      <SectionTitle page subtitle={films.length ? `${films.length} ${films.length === 1 ? "title" : "titles"} with your thumbs up` : undefined}>
        Liked films
      </SectionTitle>
      {!session?.user ? (
        <EmptyState title="Sign in to see your liked films" action={<Link href="/sign-in" className="btn btn-primary">Sign in</Link>} />
      ) : films.length === 0 ? (
        <EmptyState title="Nothing liked yet" body="Give a film a thumbs up and it will be saved here." action={<Link href="/films" className="btn btn-primary">Browse films</Link>} />
      ) : (
        <PosterGrid movies={films.map((f) => ({ imdbId: f.imdbId, title: f.movieTitle, year: f.movieYear ?? "", poster: f.moviePoster }))} />
      )}
    </div>
  );
}
