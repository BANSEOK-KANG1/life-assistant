import { PrismaClient } from "@prisma/client";

/** On Vercel without Postgres, use ephemeral SQLite in /tmp. */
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

const SQLITE_DDL = `
CREATE TABLE IF NOT EXISTS "Profile" (
  "id" TEXT NOT NULL PRIMARY KEY,
  "email" TEXT,
  "name" TEXT,
  "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE UNIQUE INDEX IF NOT EXISTS "Profile_email_key" ON "Profile"("email");

CREATE TABLE IF NOT EXISTS "UserSettings" (
  "id" TEXT NOT NULL PRIMARY KEY,
  "userId" TEXT NOT NULL,
  "briefingHour" INTEGER NOT NULL DEFAULT 7,
  "interestKeywords" TEXT NOT NULL DEFAULT '[]',
  "englishLevel" TEXT NOT NULL DEFAULT 'intermediate',
  CONSTRAINT "UserSettings_userId_fkey" FOREIGN KEY ("userId") REFERENCES "Profile" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);
CREATE UNIQUE INDEX IF NOT EXISTS "UserSettings_userId_key" ON "UserSettings"("userId");

CREATE TABLE IF NOT EXISTS "Source" (
  "id" TEXT NOT NULL PRIMARY KEY,
  "name" TEXT NOT NULL,
  "feedUrl" TEXT NOT NULL,
  "category" TEXT NOT NULL,
  "enabled" BOOLEAN NOT NULL DEFAULT true,
  "outlet" TEXT
);
CREATE UNIQUE INDEX IF NOT EXISTS "Source_feedUrl_key" ON "Source"("feedUrl");

CREATE TABLE IF NOT EXISTS "Briefing" (
  "id" TEXT NOT NULL PRIMARY KEY,
  "userId" TEXT,
  "date" TEXT NOT NULL,
  "type" TEXT NOT NULL,
  "payload" TEXT NOT NULL,
  "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "Briefing_userId_fkey" FOREIGN KEY ("userId") REFERENCES "Profile" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);
CREATE UNIQUE INDEX IF NOT EXISTS "Briefing_userId_date_type_key" ON "Briefing"("userId", "date", "type");
CREATE INDEX IF NOT EXISTS "Briefing_date_type_idx" ON "Briefing"("date", "type");

CREATE TABLE IF NOT EXISTS "EnglishItem" (
  "id" TEXT NOT NULL PRIMARY KEY,
  "userId" TEXT,
  "word" TEXT NOT NULL,
  "meaning" TEXT NOT NULL,
  "exampleEn" TEXT,
  "exampleKo" TEXT,
  "status" TEXT NOT NULL DEFAULT 'new',
  "sourceTitle" TEXT,
  "sourceUrl" TEXT,
  "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "nextReviewAt" DATETIME,
  CONSTRAINT "EnglishItem_userId_fkey" FOREIGN KEY ("userId") REFERENCES "Profile" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);
CREATE INDEX IF NOT EXISTS "EnglishItem_status_idx" ON "EnglishItem"("status");
`;

export async function ensureDatabase() {
  if (globalForPrisma.dbReady) return;
  try {
    await prisma.source.count();
    globalForPrisma.dbReady = true;
    return;
  } catch {
    /* create schema */
  }

  const statements = SQLITE_DDL.split(";")
    .map((s) => s.trim())
    .filter(Boolean);

  for (const sql of statements) {
    await prisma.$executeRawUnsafe(sql);
  }
  globalForPrisma.dbReady = true;
}
