import { GenerateBriefingButton } from "@/components/GenerateBriefingButton";
import {
  EmptyState,
  EnglishLessonCard,
  NewsCard,
  SectionHeader,
  WorldCard,
} from "@/components/Cards";
import { resolveProvider } from "@/lib/ai";
import { getOrCreateTodayBriefings } from "@/lib/pipeline";

export const dynamic = "force-dynamic";
export const maxDuration = 120;

export default async function HomePage() {
  const bundle = await getOrCreateTodayBriefings();
  const home = bundle.homePayload;
  const provider = resolveProvider();

  return (
    <main className="space-y-6">
      <header className="overflow-hidden rounded-3xl bg-gradient-to-br from-[var(--hero-from)] to-[var(--hero-to)] p-5 text-white shadow-lg">
        <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-white/70">
          Life Assistant
        </p>
        <h1 className="mt-2 font-[family-name:var(--font-display)] text-3xl font-semibold tracking-tight">
          오늘 아침 브리핑
        </h1>
        <p className="mt-2 text-sm text-white/80">
          {bundle.date} · 시사 · 국제 · 영어를 한 화면에서
        </p>
        <div className="mt-4">
          <GenerateBriefingButton variant="hero" />
        </div>
        <p className="mt-3 text-[11px] text-white/60">
          AI: {provider ?? "미설정 (플레이스홀더 모드)"} · 첫 로딩 시 자동 생성
        </p>
      </header>

      <section>
        <SectionHeader eyebrow="News" title="오늘의 시사 Top 3" href="/news" />
        <div className="space-y-3">
          {home.newsTop.map((item) => (
            <NewsCard key={item.url + item.title} item={item} />
          ))}
        </div>
      </section>

      <section>
        <SectionHeader eyebrow="World" title="국제 하이라이트" href="/world" />
        <div className="space-y-3">
          {home.worldHighlights.map((issue) => (
            <WorldCard key={issue.url + issue.title} issue={issue} />
          ))}
        </div>
      </section>

      <section>
        <SectionHeader eyebrow="English" title="오늘의 영어 레슨" href="/english" />
        {home.englishLesson ? (
          <EnglishLessonCard lesson={home.englishLesson} />
        ) : (
          <EmptyState title="레슨 없음" body="브리핑을 다시 생성해 주세요." />
        )}
      </section>
    </main>
  );
}
