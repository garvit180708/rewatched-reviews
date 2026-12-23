import { NextResponse } from "next/server";
import sharp from "sharp";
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

  // Posters are saved as "/api/images?src=<Trakt's address>".
  const src = new URL(puzzle.poster, "http://localhost").searchParams.get("src") ?? puzzle.poster;
  const res = await fetch(src, { cache: "no-store" }).catch(() => null);
  if (!res?.ok) return new NextResponse(null, { status: 502 });
  const mosaic = await sharp(await res.arrayBuffer()).resize(width).webp({ quality: 90 }).toBuffer();
  return new NextResponse(new Uint8Array(mosaic), {
    headers: { "Content-Type": "image/webp", "Cache-Control": "private, no-store" },
  });
}
