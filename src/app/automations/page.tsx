import { ComingSoon } from "@/components/Cards";

export default function AutomationsPage() {
  return (
    <main>
      <ComingSoon
        title="자동화 트리거"
        links={[
          {
            label: "blog_naver README",
            href: "https://github.com/BANSEOK-KANG1",
            note: "로컬 경로: /Users/kangbanseok/blog_naver",
          },
          {
            label: "job-fit-radar README",
            href: "https://github.com/BANSEOK-KANG1",
            note: "로컬 경로: /Users/kangbanseok/job-fit-radar",
          },
          {
            label: "Pitch & Press (football)",
            href: "https://github.com/BANSEOK-KANG1",
            note: "기존 축구·시사 영어 앱 — Phase 3 상태 연동 예정",
          },
        ]}
      />
      <div className="mt-4 rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-4">
        <p className="text-sm font-semibold">실행 명령 복사용</p>
        <pre className="mt-2 overflow-x-auto rounded-xl bg-[var(--chip)] p-3 text-[11px] leading-relaxed text-[var(--muted-fg)]">
{`# blog_naver
cd /Users/kangbanseok/blog_naver && source .venv/bin/activate && python main.py daily

# job-fit-radar
cd /Users/kangbanseok/job-fit-radar && source .venv/bin/activate && job-radar daily

# launchd kick (job-fit-radar)
launchctl kickstart -k gui/$(id -u)/com.job-fit-radar.daily`}
        </pre>
      </div>
    </main>
  );
}
