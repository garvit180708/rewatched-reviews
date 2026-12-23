import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { fail, readBody, withUser } from "@/lib/api";

const schema = z.object({ username: z.string().min(1) });

/** Follows the user, or unfollows them if already followed. */
export const POST = withUser(async ({ req, userId }) => {
  const { username } = await readBody(req, schema);
  const target = (await prisma.user.findUnique({ where: { username }, select: { id: true } })) ?? fail(404, "User not found");
  if (target.id === userId) fail(400, "You can't follow yourself");

  const key = { followerId: userId, followingId: target.id };
  const { count } = await prisma.follow.deleteMany({ where: key });
  if (count === 0) await prisma.follow.create({ data: key });
  return { following: count === 0 };
});
