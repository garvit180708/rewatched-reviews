import { prisma } from "@/lib/prisma";
import { fail, withUser } from "@/lib/api";

/** Likes the review, or takes the like back. */
export const POST = withUser<{ id: string }>(async ({ userId, params: { id } }) => {
  const { count } = await prisma.like.deleteMany({ where: { userId, reviewId: id } });
  if (count > 0) return { liked: false };

  if (!(await prisma.review.findUnique({ where: { id }, select: { id: true } }))) fail(404, "Not found");
  await prisma.like.create({ data: { userId, reviewId: id } });
  return { liked: true };
});
