import { prisma, ensureDatabase } from "./db";
import { SEED_SOURCES } from "./sources";
import { buildEnglishLesson, buildNewsBriefing, buildWorldBriefing } from "./ai";
import { dedupeByUrl, fetchFeedItems } from "./rss";
import { todayDateString } from "./date";
import type {
  EnglishPayload,
  HomePayload,
  NewsPayload,
  WorldPayload,
} from "./types";

export async function ensureSeedSources() {
  await ensureDatabase();
  for (const source of SEED_SOURCES) {
    await prisma.source.upsert({
      where: { feedUrl: source.feedUrl },
      create: {
        name: source.name,
        feedUrl: source.feedUrl,
        category: source.category,
        outlet: source.outlet,
        enabled: true,
      },
      update: {
        name: source.name,
        category: source.category,
        outlet: source.outlet,
      },
    });
  }
}

export async function ensureLocalProfile() {
  const existing = await prisma.profile.findFirst({
    where: { email: "local@life-assistant.app" },
  });
  if (existing) return existing;
  return prisma.profile.create({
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

async function collectCategory(category: "news" | "world") {
  const sources = await prisma.source.findMany({
    where: { category, enabled: true },
  });
  const batches = await Promise.all(
    sources.map((s) => fetchFeedItems(s.feedUrl, s.outlet || s.name, 6)),
  );
  return dedupeByUrl(batches.flat());
}

export async function generateDailyBriefings(userId?: string | null) {
  await ensureSeedSources();
  const profile = userId
    ? await prisma.profile.findUnique({ where: { id: userId } })
    : await ensureLocalProfile();
  const uid = profile?.id ?? null;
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

  const upsert = async (type: string, payload: unknown) => {
    const existing = await prisma.briefing.findFirst({
      where: { userId: uid, date, type },
    });
    if (existing) {
      return prisma.briefing.update({
        where: { id: existing.id },
        data: { payload: JSON.stringify(payload) },
      });
    }
    return prisma.briefing.create({
      data: {
        userId: uid,
        date,
        type,
        payload: JSON.stringify(payload),
      },
    });
  };

  await Promise.all([
    upsert("home", homePayload),
    upsert("news", newsPayload),
    upsert("world", worldPayload),
    upsert("english", englishPayload),
  ]);

  if (uid) {
    for (const v of lesson.vocab) {
      const found = await prisma.englishItem.findFirst({
        where: { userId: uid, word: v.word },
      });
      if (!found) {
        await prisma.englishItem.create({
          data: {
            userId: uid,
            word: v.word,
            meaning: v.meaning,
            exampleEn: lesson.pattern.exampleEn,
            exampleKo: lesson.pattern.exampleKo,
            status: "new",
            sourceTitle: lesson.title,
            sourceUrl: lesson.sourceUrl,
            nextReviewAt: new Date(),
          },
        });
      }
    }
  }

  return { date, homePayload, newsPayload, worldPayload, englishPayload };
}

export async function getBriefingPayload<T>(
  type: string,
  date = todayDateString(),
): Promise<T | null> {
  await ensureDatabase();
  const row = await prisma.briefing.findFirst({
    where: { date, type },
    orderBy: { createdAt: "desc" },
  });
  if (!row) return null;
  try {
    return JSON.parse(row.payload) as T;
  } catch {
    return null;
  }
}
