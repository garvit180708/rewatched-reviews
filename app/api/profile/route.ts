import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { readBody, withUser } from "@/lib/api";
import { GENRES } from "@/lib/genres";

const schema = z.object({
  name: z.string().trim().min(1).max(60),
  bio: z.string().trim().max(300),
  favoriteGenre: z.enum(GENRES).or(z.literal("")),
});

export const PATCH = withUser(async ({ req, userId }) => {
  const profile = await readBody(req, schema);
  await prisma.user.update({ where: { id: userId }, data: profile });
  return profile;
});
