import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { fail, readBody, requireOwnList, withUser } from "@/lib/api";

const schema = z.object({ itemId: z.string().min(1), direction: z.enum(["up", "down"]) });

/** Moves a film one place by swapping it with its neighbour. */
export const POST = withUser<{ id: string }>(async ({ req, userId, params }) => {
  await requireOwnList(params.id, userId);
  const { itemId, direction } = await readBody(req, schema);
  const item = (await prisma.listItem.findFirst({ where: { id: itemId, listId: params.id } })) ?? fail(404, "Not found");

  const up = direction === "up";
  const neighbour = await prisma.listItem.findFirst({
    where: { listId: params.id, position: up ? { lt: item.position } : { gt: item.position } },
    orderBy: { position: up ? "desc" : "asc" },
  });
  if (neighbour) {
    await prisma.$transaction([
      prisma.listItem.update({ where: { id: item.id }, data: { position: neighbour.position } }),
      prisma.listItem.update({ where: { id: neighbour.id }, data: { position: item.position } }),
    ]);
  }
  return { ok: true };
});
