import { EmptyState, EnglishLessonCard, SectionHeader } from "@/components/Cards";
import { GenerateBriefingButton } from "@/components/GenerateBriefingButton";
import { ReviewQueue } from "@/components/ReviewQueue";
import { getOrCreateTodayBriefings } from "@/lib/pipeline";

export const dynamic = "force-dynamic";
export const maxDuration = 120;

export default async function EnglishPage() {
  const bundle = await getOrCreateTodayBriefings();
  const payload = bundle.englishPayload;
  const items = bundle.englishItems.filter((i) => i.status !== "done");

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

      {!payload.lesson ? (
        <div className="space-y-4">
          <EmptyState title="오늘 레슨 없음" body="브리핑을 다시 생성하세요." />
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
        <ReviewQueue items={items} />
      </section>
    </main>
  );
}
