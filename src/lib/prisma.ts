import { PrismaClient } from "@prisma/client";
import { PrismaNeon } from "@prisma/adapter-neon";

declare global {
   
  var prisma: PrismaClient | undefined;
}

/**
 * Build a fresh Prisma client backed by the Neon serverless driver.
 *
 * Why an adapter? Prisma 7 + engineType "client" requires either an adapter or
 * accelerateUrl. The Neon adapter uses the `@neondatabase/serverless` driver
 * which is WebSocket-compatible — required for Neon pooler endpoints over
 * serverless / Edge runtimes.
 *
 * The instance is cached on `globalThis` in dev to avoid exhausting the pool
 * during hot-reload.
 */
function createPrismaClient(): PrismaClient {
  const connectionString = process.env.DATABASE_URL;
  if (!connectionString) {
    throw new Error(
      "DATABASE_URL is not set. Add it to .env (see .env.example).",
    );
  }
  const adapter = new PrismaNeon({ connectionString });
  return new PrismaClient({
    adapter,
    log:
      process.env.NODE_ENV === "development"
        ? ["error", "warn"]
        : ["error"],
  });
}

export const prisma: PrismaClient = global.prisma ?? createPrismaClient();

if (process.env.NODE_ENV !== "production") {
  global.prisma = prisma;
}