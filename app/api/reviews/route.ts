import { Prisma } from "@prisma/client";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { fail, filmSchema, readBody, withUser } from "@/lib/api";
import { hasLogged, logId } from "@/lib/logs";

const schema = filmSchema.extend({
  rating: z.number().min(0.5).max(5),
  body: z.string().max(5000).default(""),
  containsSpoilers: z.boolean().default(false),
  rewatch: z.boolean().default(false),
  watchedOn: z.string().date().optional(),
});

/** Logs a film: saves a review and a diary entry together. Each film can be logged once. */
export const POST = withUser(async ({ req, userId }) => {
  const { body, containsSpoilers, watchedOn, ...log } = await readBody(req, schema);
  if (await hasLogged(userId, log.imdbId)) fail(409, "You've already logged this title.");

  try {
    const [review] = await prisma.$transaction([
      prisma.review.create({ data: { ...log, id: logId(userId, log.imdbId), userId, body, containsSpoilers } }),
      prisma.diaryLog.create({
        data: { ...log, userId, notes: body, watchedOn: watchedOn ? new Date(`${watchedOn}T12:00:00Z`) : new Date() },
      }),
    ]);
    return review;
  } catch (err) {
    // Two saves arrived at once and the other one won.
    if (err instanceof Prisma.PrismaClientKnownRequestError && err.code === "P2002") fail(409, "You've already logged this title.");
    throw err;
  }
});
