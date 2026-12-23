import { prisma } from "@/lib/prisma";
import { filmSchema, readBody, readQuery, withUser } from "@/lib/api";

/** The viewer's own liked films, newest first. */
export const GET = withUser(({ userId }) =>
  prisma.filmLike.findMany({
    where: { userId },
    orderBy: { createdAt: "desc" },
    select: { imdbId: true, movieTitle: true, moviePoster: true, movieYear: true },
  })
);

export const PUT = withUser(async ({ req, userId }) => {
  const film = await readBody(req, filmSchema);
  await prisma.filmLike.upsert({
    where: { userId_imdbId: { userId, imdbId: film.imdbId } },
    create: { ...film, userId },
    update: {},
  });
  return { liked: true };
});

export const DELETE = withUser(async ({ req, userId }) => {
  await prisma.filmLike.deleteMany({ where: { userId, imdbId: readQuery(req, "imdbId") } });
  return { liked: false };
});
