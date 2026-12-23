import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getServerSession } from "@/lib/get-session";
import { getPuzzle, POSTER_WIDTHS } from "@/lib/guess";

export const dynamic = "force-dynamic";

/**
 * Today's poster, shrunk to a few pixels wide on the server. The browser never
 * gets a sharper version, or the film's address, than the viewer has earned.
 */
export async function GET() {
  const [session, puzzle] = await Promise.all([getServerSession(), getPuzzle().catch(() => null)]);
  if (!puzzle) return new NextResponse(null, { status: 503 });
  const play = session?.user
    ? await prisma.guessPlay.findUnique({ where: { userId_day: { userId: session.user.id, day: puzzle.day } }, select: { tries: true } })
    : null;
  const width = POSTER_WIDTHS[Math.min(play?.tries ?? 0, POSTER_WIDTHS.length - 1)];

  const origin = process.env.BETTER_AUTH_URL ?? "http://localhost:3000";
  const res = await fetch(`${origin}/_next/image?url=${encodeURIComponent(puzzle.poster)}&w=${width}&q=90`, {
    headers: { Accept: "image/webp" },
    cache: "no-store",
  }).catch(() => null);
  if (!res?.ok) return new NextResponse(null, { status: 502 });
  return new NextResponse(await res.arrayBuffer(), {
    headers: { "Content-Type": res.headers.get("content-type") ?? "image/webp", "Cache-Control": "private, no-store" },
  });
}
