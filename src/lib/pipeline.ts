import { randomUUID } from "crypto";
import { buildEnglishLesson, buildNewsBriefing, buildWorldBriefing } from "./ai";
import { cacheGet, cacheSet, type CachedBriefingBundle } from "./cache";
import { todayDateString } from "./date";
import { ensureDatabase, prisma } from "./db";
import { dedupeByUrl, fetchFeedItems } from "./rss";
import { SEED_SOURCES } from "./sources";
import type {
  EnglishPayload,
  HomePayload,
  NewsPayload,
  WorldPayload,
} from "./types";

async function collectCategory(category: "news" | "world") {
  const sources = SEED_SOURCES.filter((s) => s.category === category);
  const batches = await Promise.all(
    sources.map((s) => fetchFeedItems(s.feedUrl, s.outlet || s.name, 6)),
  );
  return dedupeByUrl(batches.flat());
}

async function tryPersistToDb(bundle: CachedBriefingBundle) {
  try {
    await ensureDatabase();
    let profile = await prisma.profile.findFirst({
      where: { email: "local@life-assistant.app" },
    });
    if (!profile) {
      profile = await prisma.profile.create({
        data: {
          email: "local@life-assistant.app",
          name: "Local User",
          settings: {
            create: {
              briefingHour: 7,
              interestKeywords: JSON.stringify(["economy", "tech", "geopolitics"]),
              englishLevel: "intermediate",
            },
          },
        },
      });
    }
    const uid = profile.id;
    const upsert = async (type: string, payload: unknown) => {
      const existing = await prisma.briefing.findFirst({
        where: { userId: uid, date: bundle.date, type },
      });
      if (existing) {
        await prisma.briefing.update({
          where: { id: existing.id },
          data: { payload: JSON.stringify(payload) },
        });
      } else {
        await prisma.briefing.create({
          data: {
            userId: uid,
            date: bundle.date,
            type,
            payload: JSON.stringify(payload),
          },
        });
      }
    };
    await Promise.all([
      upsert("home", bundle.homePayload),
      upsert("news", bundle.newsPayload),
      upsert("world", bundle.worldPayload),
      upsert("english", bundle.englishPayload),
    ]);

    for (const v of bundle.englishPayload.lesson.vocab) {
      const found = await prisma.englishItem.findFirst({
        where: { userId: uid, word: v.word },
      });
      if (!found) {
        await prisma.englishItem.create({
          data: {
            userId: uid,
            word: v.word,
            meaning: v.meaning,
            exampleEn: bundle.englishPayload.lesson.pattern.exampleEn,
            exampleKo: bundle.englishPayload.lesson.pattern.exampleKo,
            status: "new",
            sourceTitle: bundle.englishPayload.lesson.title,
            sourceUrl: bundle.englishPayload.lesson.sourceUrl,
            nextReviewAt: new Date(),
          },
        });
      }
    }
  } catch (e) {
    console.warn(
      "DB persist skipped (cache still works):",
      e instanceof Error ? e.message : e,
    );
  }
}

async function tryLoadFromDb(date: string): Promise<CachedBriefingBundle | null> {
  try {
    await ensureDatabase();
    const rows = await prisma.briefing.findMany({
      where: { date },
      orderBy: { createdAt: "desc" },
    });
    if (!rows.length) return null;
    const byType = new Map(rows.map((r) => [r.type, r.payload]));
    const homeRaw = byType.get("home");
    const newsRaw = byType.get("news");
    const worldRaw = byType.get("world");
    const englishRaw = byType.get("english");
    if (!homeRaw || !newsRaw || !worldRaw || !englishRaw) return null;

    const englishItems = await prisma.englishItem.findMany({
      where: { status: { not: "done" } },
      orderBy: [{ status: "asc" }, { createdAt: "desc" }],
      take: 30,
    });

    return {
      date,
      homePayload: JSON.parse(homeRaw) as HomePayload,
      newsPayload: JSON.parse(newsRaw) as NewsPayload,
      worldPayload: JSON.parse(worldRaw) as WorldPayload,
      englishPayload: JSON.parse(englishRaw) as EnglishPayload,
      englishItems: englishItems.map((i) => ({
        id: i.id,
        word: i.word,
        meaning: i.meaning,
        status: i.status,
        exampleEn: i.exampleEn,
        exampleKo: i.exampleKo,
      })),
    };
  } catch {
    return null;
  }
}

export async function generateDailyBriefings(): Promise<CachedBriefingBundle> {
  const date = todayDateString();
  const [newsRaw, worldRaw] = await Promise.all([
    collectCategory("news"),
    collectCategory("world"),
  ]);

  const newsItems = await buildNewsBriefing(newsRaw);
  const worldIssues = await buildWorldBriefing(worldRaw.length ? worldRaw : newsRaw);

  const lessonSource =
    newsRaw.find((i) => i.excerpt.length > 80) ||
    worldRaw.find((i) => i.excerpt.length > 40) ||
    newsRaw[0] ||
    worldRaw[0];

  const lesson = lessonSource
    ? await buildEnglishLesson({
        title: lessonSource.title,
        excerpt: lessonSource.excerpt || lessonSource.title,
        url: lessonSource.url,
      })
    : await buildEnglishLesson({
        title: "Daily English placeholder",
        excerpt:
          "Diplomats gathered for talks aimed at reducing tensions while markets watched closely for policy signals.",
        url: "#",
      });

  const now = new Date().toISOString();
  const newsPayload: NewsPayload = { items: newsItems, generatedAt: now };
  const worldPayload: WorldPayload = { issues: worldIssues, generatedAt: now };
  const englishPayload: EnglishPayload = { lesson, generatedAt: now };
  const homePayload: HomePayload = {
    newsTop: newsItems.slice(0, 3),
    worldHighlights: worldIssues.slice(0, 2),
    englishLesson: lesson,
    generatedAt: now,
  };

  const englishItems = lesson.vocab.map((v) => ({
    id: randomUUID(),
    word: v.word,
    meaning: v.meaning,
    status: "new",
    exampleEn: lesson.pattern.exampleEn,
    exampleKo: lesson.pattern.exampleKo,
  }));

  const bundle: CachedBriefingBundle = {
    date,
    homePayload,
    newsPayload,
    worldPayload,
    englishPayload,
    englishItems,
  };

  cacheSet(bundle);
  await tryPersistToDb(bundle);
  return bundle;
}

/** Cache → DB → generate. Always returns today's briefing. */
export async function getOrCreateTodayBriefings(): Promise<CachedBriefingBundle> {
  const date = todayDateString();
  const cached = cacheGet(date);
  if (cached) return cached;

  const fromDb = await tryLoadFromDb(date);
  if (fromDb) {
    cacheSet(fromDb);
    return fromDb;
  }

  return generateDailyBriefings();
}

export async function getBriefingPayload<T>(
  type: "home" | "news" | "world" | "english",
  date = todayDateString(),
): Promise<T | null> {
  const cached = cacheGet(date);
  if (cached) {
    if (type === "home") return cached.homePayload as T;
    if (type === "news") return cached.newsPayload as T;
    if (type === "world") return cached.worldPayload as T;
    if (type === "english") return cached.englishPayload as T;
  }

  const fromDb = await tryLoadFromDb(date);
  if (fromDb) {
    cacheSet(fromDb);
    if (type === "home") return fromDb.homePayload as T;
    if (type === "news") return fromDb.newsPayload as T;
    if (type === "world") return fromDb.worldPayload as T;
    if (type === "english") return fromDb.englishPayload as T;
  }
  return null;
}
