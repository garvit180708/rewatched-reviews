import { createHash } from "crypto";
import { prisma } from "@/lib/prisma";

/** A film counts as logged if the user has a review or a diary entry for it. */
export async function hasLogged(userId: string, imdbId: string) {
  const where = { userId, imdbId };
  const [review, entry] = await Promise.all([
    prisma.review.findFirst({ where, select: { id: true } }),
    prisma.diaryLog.findFirst({ where, select: { id: true } }),
  ]);
  return Boolean(review || entry);
}

/** Same user and title always give the same ID, so the database refuses a second log. */
export function logId(userId: string, imdbId: string) {
  return createHash("sha256").update(`${userId}:${imdbId}`).digest("hex").slice(0, 32);
}

/** The review and diary entry of one log are saved together, moments apart. */
export function sameLog(log: { userId: string; imdbId: string; createdAt: Date }) {
  const t = log.createdAt.getTime();
  return {
    userId: log.userId,
    imdbId: log.imdbId,
    createdAt: { gte: new Date(t - 10_000), lte: new Date(t + 10_000) },
  };
}
