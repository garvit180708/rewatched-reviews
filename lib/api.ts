import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { getServerSession } from "@/lib/get-session";

class ApiError extends Error {
  constructor(public status: number, message: string) {
    super(message);
  }
}

/** Stops the request and replies with `{ error: message }`. */
export function fail(status: number, message: string): never {
  throw new ApiError(status, message);
}

type Context<P> = { req: NextRequest; userId: string; params: P };

/** Wraps an API route: only signed-in users get through, and whatever it returns is sent as JSON. */
export function withUser<P = {}>(handler: (ctx: Context<P>) => Promise<unknown>) {
  return async (req: NextRequest, { params }: { params: Promise<P> }) => {
    const session = await getServerSession();
    if (!session?.user) return NextResponse.json({ error: "Sign in required" }, { status: 401 });
    try {
      return NextResponse.json(await handler({ req, userId: session.user.id, params: await params }));
    } catch (err) {
      if (err instanceof ApiError) return NextResponse.json({ error: err.message }, { status: err.status });
      throw err;
    }
  };
}

/** The request's JSON, checked against a schema. */
export async function readBody<S extends z.ZodTypeAny>(req: NextRequest, schema: S): Promise<z.output<S>> {
  const parsed = schema.safeParse(await req.json().catch(() => null));
  return parsed.success ? parsed.data : fail(400, "Invalid request");
}

/** A required `?name=` from the address. */
export function readQuery(req: NextRequest, name: string) {
  return req.nextUrl.searchParams.get(name) || fail(400, `Missing ${name}`);
}

/** Replies "not found" unless the list belongs to this user. */
export async function requireOwnList(id: string, userId: string) {
  const list = await prisma.movieList.findFirst({ where: { id, userId }, select: { id: true } });
  if (!list) fail(404, "Not found");
}

/** How a film is saved on lists, likes, logs and the watchlist. */
export const filmSchema = z.object({
  imdbId: z.string().regex(/^tt\d+$/),
  movieTitle: z.string().min(1).max(300),
  moviePoster: z.string().max(1000).nullish(),
  movieYear: z.string().max(20).nullish(),
});
