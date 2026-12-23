import { prisma } from "@/lib/prisma";
import { fail, withUser } from "@/lib/api";
import { sameLog } from "@/lib/logs";

export const DELETE = withUser<{ id: string }>(async ({ userId, params: { id } }) => {
  const review = (await prisma.review.findFirst({ where: { id, userId } })) ?? fail(404, "Not found");

  // The matching diary entry goes too, so the title can be logged again.
  await prisma.$transaction([
    prisma.review.delete({ where: { id } }),
    prisma.diaryLog.deleteMany({ where: sameLog(review) }),
  ]);
  return { ok: true };
});
