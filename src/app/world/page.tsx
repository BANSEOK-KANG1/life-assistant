import { EmptyState, SectionHeader, WorldCard } from "@/components/Cards";
import { GenerateBriefingButton } from "@/components/GenerateBriefingButton";
import { todayDateString } from "@/lib/date";
import { getBriefingPayload } from "@/lib/pipeline";
import type { WorldPayload } from "@/lib/types";

export const dynamic = "force-dynamic";

export default async function WorldPage() {
  const payload = await getBriefingPayload<WorldPayload>("world", todayDateString());

  return (
    <main className="space-y-5">
      <header>
        <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[var(--muted)]">
          International affairs
        </p>
        <h1 className="font-[family-name:var(--font-display)] text-2xl font-semibold">
          국제정세
        </h1>
        <p className="mt-1 text-sm text-[var(--muted)]">
          지역 태그 · 한 줄 상황 · 키워드로 이슈를 빠르게 훑습니다.
        </p>
      </header>

      {!payload?.issues?.length ? (
        <div className="space-y-4">
          <EmptyState title="국제 브리핑 없음" body="홈에서 오늘 브리핑을 생성하세요." />
          <GenerateBriefingButton />
        </div>
      ) : (
        <section className="space-y-3">
          <SectionHeader
            eyebrow={`${payload.issues.length} issues`}
            title="오늘의 이슈 카드"
          />
          {payload.issues.map((issue) => (
            <WorldCard key={issue.url + issue.title} issue={issue} />
          ))}
        </section>
      )}
    </main>
  );
}
