import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { filmSchema, readBody, requireOwnList, withUser } from "@/lib/api";
import { GENRES } from "@/lib/genres";
import { getServerSession } from "@/lib/get-session";

type Params = { id: string };

export async function GET(_req: NextRequest, { params }: { params: Promise<Params> }) {
  const { id } = await params;
  const [session, list] = await Promise.all([
    getServerSession(),
    prisma.movieList.findUnique({
      where: { id },
      include: { user: { select: { name: true, username: true } }, items: { orderBy: { position: "asc" } } },
    }),
  ]);
  // Private lists look missing to everyone but their owner.
  if (!list || (!list.isPublic && list.userId !== session?.user?.id)) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }
  return NextResponse.json(list);
}

/** Adds a film to the end of the list. */
export const POST = withUser<Params>(async ({ req, userId, params }) => {
  await requireOwnList(params.id, userId);
  const film = await readBody(req, filmSchema);
  const last = await prisma.listItem.aggregate({ where: { listId: params.id }, _max: { position: true } });
  return prisma.listItem.create({ data: { ...film, listId: params.id, position: (last._max.position ?? -1) + 1 } });
});

/** Changes the list's genre. */
export const PATCH = withUser<Params>(async ({ req, userId, params }) => {
  await requireOwnList(params.id, userId);
  const data = await readBody(req, z.object({ genre: z.enum(GENRES).nullable() }));
  await prisma.movieList.update({ where: { id: params.id }, data });
  return data;
});
