import { PrismaClient } from "@prisma/client";

const CONNECTIONS = 5;

/** Neon drops idle connections, so ours are kept few and replaced before that happens. */
function databaseUrl() {
  const url = new URL(process.env.DATABASE_URL!);
  url.searchParams.set("connection_limit", String(CONNECTIONS));
  url.searchParams.set("max_idle_connection_lifetime", "30");
  return url.href;
}

const isRead = (operation: string) => /^(find|count|aggregate|groupBy)/.test(operation);
const isDropped = (err: unknown) =>
  /closed the connection|Can't reach database|connection.*(closed|reset|terminat)/i.test(err instanceof Error ? err.message : "");

function createClient() {
  const client = new PrismaClient({ datasourceUrl: databaseUrl(), log: ["error"] });
  return client.$extends({
    query: {
      // A dropped connection only shows when it's used. Reads are safe to repeat; a write might have gone through.
      async $allOperations({ operation, args, query }) {
        for (let tries = 0; ; tries++) {
          try {
            return await query(args);
          } catch (err) {
            if (tries >= CONNECTIONS || !isRead(operation) || !isDropped(err)) throw err;
          }
        }
      },
    },
  });
}

const globalForPrisma = globalThis as unknown as { prisma?: ReturnType<typeof createClient> };

export const prisma = globalForPrisma.prisma ?? createClient();

if (process.env.NODE_ENV !== "production") globalForPrisma.prisma = prisma;
