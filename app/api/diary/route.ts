import { prisma } from "@/lib/prisma";
import { fail, readQuery, withUser } from "@/lib/api";
import { sameLog } from "@/lib/logs";

export const GET = withUser(({ userId }) =>
  prisma.diaryLog.findMany({ where: { userId }, orderBy: { watchedOn: "desc" } })
);

export const DELETE = withUser(async ({ req, userId }) => {
  const id = readQuery(req, "id");
  const log = (await prisma.diaryLog.findFirst({ where: { id, userId } })) ?? fail(404, "Not found");

  // The matching review goes too, so the title can be logged again.
  await prisma.$transaction([
    prisma.diaryLog.delete({ where: { id } }),
    prisma.review.deleteMany({ where: sameLog(log) }),
  ]);
  return { ok: true };
});
