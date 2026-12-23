import { prisma } from "@/lib/prisma";
import { fail, readQuery, withUser } from "@/lib/api";

const TITLES: Record<string, string> = { movies: "My Top Movies", series: "My Top TV Shows" };

/** The viewer's own top movies or top series, created the first time it's opened. */
export const GET = withUser(({ req, userId }) => {
  const kind = readQuery(req, "kind");
  const title = TITLES[kind] ?? fail(400, "Unknown kind");
  return prisma.movieList.upsert({
    where: { userId_kind: { userId, kind } },
    create: { userId, kind, title, isRanked: true },
    update: {},
    include: { items: { orderBy: { position: "asc" } } },
  });
});
