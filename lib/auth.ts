import { betterAuth } from "better-auth";
import { prismaAdapter } from "better-auth/adapters/prisma";
import { after } from "next/server";
import { sendResetEmail } from "@/lib/email";
import { prisma } from "@/lib/prisma";

// Vercel sets VERCEL_PROJECT_PRODUCTION_URL by itself, so only other hosts need BETTER_AUTH_URL.
const vercel = process.env.VERCEL_PROJECT_PRODUCTION_URL;
const siteUrl = process.env.BETTER_AUTH_URL || (vercel ? `https://${vercel}` : "http://localhost:3000");

const MAX_RESET_EMAILS = 3; // per person every 10 minutes, so nobody's inbox can be flooded

export const auth = betterAuth({
  database: prismaAdapter(prisma, {
    provider: "postgresql",
  }),
  secret: process.env.BETTER_AUTH_SECRET,
  baseURL: siteUrl,
  emailAndPassword: {
    enabled: true,
    autoSignIn: true,
    revokeSessionsOnPasswordReset: true,
    async sendResetPassword({ user, url }) {
      const recent = await prisma.verification.count({
        where: {
          value: user.id,
          identifier: { startsWith: "reset-password:" },
          createdAt: { gt: new Date(Date.now() - 10 * 60 * 1000) },
        },
      });
      if (recent <= MAX_RESET_EMAILS) await sendResetEmail(user.email, url);
    },
  },
  // Username lives on the User model itself (see prisma/schema.prisma).
  // We collect it at sign-up time via additionalFields below and store
  // it through a custom sign-up call in app/(auth)/sign-up.
  user: {
    additionalFields: {
      username: {
        type: "string",
        required: true,
        input: true,
      },
      bio: {
        type: "string",
        required: false,
        input: false,
      },
      favoriteGenre: {
        type: "string",
        required: false,
        input: false,
      },
    },
  },
  session: {
    expiresIn: 60 * 60 * 24 * 30, // 30 days
    updateAge: 60 * 60 * 24, // refresh once a day
  },
  advanced: {
    // Emails go out after the reply, so its speed doesn't reveal who has an account.
    backgroundTasks: { handler: (task) => after(() => task) },
    database: { generateId: false }, // let Prisma's cuid() default handle IDs
  },
});

export type Session = typeof auth.$Infer.Session;
