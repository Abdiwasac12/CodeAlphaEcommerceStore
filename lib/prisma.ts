import "server-only";
import { PrismaClient } from "@/generated/prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";

// Reuse the client across hot-reloads in development to avoid exhausting
// database connections.
const globalForPrisma = globalThis as unknown as {
  prisma: PrismaClient | undefined;
};

function createPrismaClient() {
  const adapter = new PrismaPg(
    {
      connectionString: process.env.DATABASE_URL,
      // Recycle idle connections before the pooled Postgres endpoint drops
      // them server-side, and keep them alive — this avoids the intermittent
      // "server conn crashed" DriverAdapterError from reusing a dead socket.
      max: 10,
      idleTimeoutMillis: 10_000,
      connectionTimeoutMillis: 15_000,
      keepAlive: true,
    },
    {
      // An idle-client error must not crash the process. The pool evicts the
      // broken connection and the next query transparently reconnects.
      onPoolError: (err) => {
        console.error("[prisma] pg pool error:", err.message);
      },
    }
  );
  return new PrismaClient({ adapter });
}

export const prisma = globalForPrisma.prisma ?? createPrismaClient();

if (process.env.NODE_ENV !== "production") {
  globalForPrisma.prisma = prisma;
}
