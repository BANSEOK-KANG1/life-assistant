import { EmptyState, EnglishLessonCard, SectionHeader } from "@/components/Cards";
import { GenerateBriefingButton } from "@/components/GenerateBriefingButton";
import { ReviewQueue } from "@/components/ReviewQueue";
import { prisma } from "@/lib/db";
import { ensureDatabase } from "@/lib/db";
import { todayDateString } from "@/lib/date";
import { getBriefingPayload } from "@/lib/pipeline";
import type { EnglishPayload } from "@/lib/types";

export const dynamic = "force-dynamic";

export default async function EnglishPage() {
  await ensureDatabase();
  const payload = await getBriefingPayload<EnglishPayload>("english", todayDateString());
  const items = await prisma.englishItem.findMany({
    where: { status: { not: "done" } },
    orderBy: [{ status: "asc" }, { createdAt: "desc" }],
    take: 30,
  });

  return (
    <main className="space-y-6">
      <header>
        <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[var(--muted)]">
          English study
        </p>
        <h1 className="font-[family-name:var(--font-display)] text-2xl font-semibold">
          영어 공부
        </h1>
        <p className="mt-1 text-sm text-[var(--muted)]">
          시사·국제 브리핑 발췌로 문장·어휘·패턴을 학습합니다.
        </p>
      </header>

      {!payload?.lesson ? (
        <div className="space-y-4">
          <EmptyState title="오늘 레슨 없음" body="홈에서 브리핑을 생성하세요." />
          <GenerateBriefingButton />
        </div>
      ) : (
        <section>
          <SectionHeader eyebrow="Lesson" title="오늘의 레슨" />
          <EnglishLessonCard lesson={payload.lesson} />
        </section>
      )}

      <section>
        <SectionHeader eyebrow="Review" title="복습 큐" />
        <ReviewQueue
          items={items.map((i) => ({
            id: i.id,
            word: i.word,
            meaning: i.meaning,
            status: i.status,
            exampleEn: i.exampleEn,
            exampleKo: i.exampleKo,
          }))}
        />
      </section>
    </main>
  );
}
