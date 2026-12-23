import type { Prisma } from "@prisma/client";

/** Everything a ReviewCard needs, including whether this viewer liked it. */
export function reviewInclude(viewerId?: string) {
  return {
    user: { select: { name: true, username: true, image: true } },
    likes: { where: { userId: viewerId ?? "" }, select: { id: true } },
    _count: { select: { likes: true } },
  } satisfies Prisma.ReviewInclude;
}
