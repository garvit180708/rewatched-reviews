import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { readBody, withUser } from "@/lib/api";
import { GENRES } from "@/lib/genres";

export const dynamic = "force-dynamic";

const schema = z.object({
  title: z.string().min(1).max(120),
  description: z.string().max(1000).default(""),
  genre: z.enum(GENRES).nullish(),
  isRanked: z.boolean().default(false),
});

/** Every public list, with its first four films. */
export async function GET() {
  const lists = await prisma.movieList.findMany({
    where: { isPublic: true },
    orderBy: { createdAt: "desc" },
    include: {
      user: { select: { name: true, username: true } },
      items: { orderBy: { position: "asc" }, take: 4 },
      _count: { select: { items: true } },
    },
  });
  return NextResponse.json(lists);
}

export const POST = withUser(async ({ req, userId }) =>
  prisma.movieList.create({ data: { ...(await readBody(req, schema)), userId } })
);
