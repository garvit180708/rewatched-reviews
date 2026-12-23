import { prisma } from "@/lib/prisma";
import { fail, requireOwnList, withUser } from "@/lib/api";

export const DELETE = withUser<{ id: string; itemId: string }>(async ({ userId, params }) => {
  await requireOwnList(params.id, userId);
  // Matching on the list too, so nobody can remove films from someone else's.
  const { count } = await prisma.listItem.deleteMany({ where: { id: params.itemId, listId: params.id } });
  if (count === 0) fail(404, "Not found");
  return { ok: true };
});
