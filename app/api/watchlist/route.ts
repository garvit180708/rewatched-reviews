import { prisma } from "@/lib/prisma";
import { filmSchema, readBody, readQuery, withUser } from "@/lib/api";

export const GET = withUser(({ userId }) =>
  prisma.watchlistItem.findMany({ where: { userId }, orderBy: { addedAt: "desc" } })
);

export const POST = withUser(async ({ req, userId }) => {
  const film = await readBody(req, filmSchema);
  return prisma.watchlistItem.upsert({
    where: { userId_imdbId: { userId, imdbId: film.imdbId } },
    create: { ...film, userId },
    update: {},
  });
});

export const DELETE = withUser(async ({ req, userId }) => {
  await prisma.watchlistItem.deleteMany({ where: { userId, imdbId: readQuery(req, "imdbId") } });
  return { ok: true };
});
