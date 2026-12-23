import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { readBody, withUser } from "@/lib/api";

// The browser shrinks pictures to about 200x200 first. The limit stops
// anyone from storing a huge file in the database.
const schema = z.object({ image: z.string().startsWith("data:image/").max(400_000) });

export const POST = withUser(async ({ req, userId }) => {
  const { image } = await readBody(req, schema);
  await prisma.user.update({ where: { id: userId }, data: { image } });
  return { image };
});

export const DELETE = withUser(async ({ userId }) => {
  await prisma.user.update({ where: { id: userId }, data: { image: null } });
  return { ok: true };
});
