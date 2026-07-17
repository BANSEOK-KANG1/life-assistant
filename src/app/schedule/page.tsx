import { ComingSoon } from "@/components/Cards";

export default function SchedulePage() {
  return (
    <main>
      <ComingSoon
        title="일정 (Day Anchor)"
        links={[
          {
            label: "Day Anchor (Live)",
            href: "https://day-anchor.vercel.app",
            note: "기존 일정·할 일 PWA. 이후 Today에 일정 요약 API 연동 예정",
          },
          {
            label: "Day Anchor GitHub",
            href: "https://github.com/BANSEOK-KANG1/day-anchor",
            note: "로컬 폴더가 없다면 clone 후 사용",
          },
          {
            label: "Pitch & Press — 더 깊게 공부하기",
            href: "https://github.com/BANSEOK-KANG1",
            note: "football 앱의 시사 영어 학습 뷰로 연결 (Phase 3)",
          },
        ]}
      />
    </main>
  );
}
