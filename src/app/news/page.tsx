import { EmptyState, NewsCard, SectionHeader } from "@/components/Cards";
import { GenerateBriefingButton } from "@/components/GenerateBriefingButton";
import { todayDateString } from "@/lib/date";
import { getBriefingPayload } from "@/lib/pipeline";
import type { NewsPayload } from "@/lib/types";

export const dynamic = "force-dynamic";

export default async function NewsPage() {
  const payload = await getBriefingPayload<NewsPayload>("news", todayDateString());

  return (
    <main className="space-y-5">
      <header>
        <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[var(--muted)]">
          Daily digest
        </p>
        <h1 className="font-[family-name:var(--font-display)] text-2xl font-semibold">
          시사 뉴스 정리
        </h1>
        <p className="mt-1 text-sm text-[var(--muted)]">
          RSS 제목·요약·링크만 사용합니다. 원문 전문은 게시하지 않습니다.
        </p>
      </header>

      {!payload?.items?.length ? (
        <div className="space-y-4">
          <EmptyState title="시사 브리핑 없음" body="홈에서 오늘 브리핑을 생성하세요." />
          <GenerateBriefingButton />
        </div>
      ) : (
        <section className="space-y-3">
          <SectionHeader
            eyebrow={`${payload.items.length} stories`}
            title="오늘의 시사"
          />
          {payload.items.map((item) => (
            <NewsCard key={item.url + item.title} item={item} />
          ))}
        </section>
      )}
    </main>
  );
}
