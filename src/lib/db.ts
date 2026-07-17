import { PrismaClient } from "@prisma/client";
import { execSync } from "child_process";

/** On Vercel, prefer Postgres. Fallback: ephemeral SQLite in /tmp. */
if (
  process.env.VERCEL &&
  (!process.env.DATABASE_URL || process.env.DATABASE_URL.startsWith("file:"))
) {
  process.env.DATABASE_URL = "file:/tmp/life-assistant.db";
}

const globalForPrisma = globalThis as unknown as {
  prisma?: PrismaClient;
  dbReady?: boolean;
};

export const prisma =
  globalForPrisma.prisma ??
  new PrismaClient({
    log: process.env.NODE_ENV === "development" ? ["error", "warn"] : ["error"],
  });

if (process.env.NODE_ENV !== "production") globalForPrisma.prisma = prisma;

export async function ensureDatabase() {
  if (globalForPrisma.dbReady) return;
  try {
    await prisma.$queryRaw`SELECT 1`;
    await prisma.source.count();
    globalForPrisma.dbReady = true;
    return;
  } catch {
    /* need migrate */
  }
  try {
    execSync("npx prisma db push --skip-generate --accept-data-loss", {
      stdio: "pipe",
      env: { ...process.env },
      cwd: process.cwd(),
    });
    globalForPrisma.dbReady = true;
  } catch (e) {
    console.error("prisma db push failed:", e instanceof Error ? e.message : e);
    throw e;
  }
}
