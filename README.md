# Life Assistant

개인용 아침 브리핑 비서 — **시사 · 국제정세 · 영어 학습**을 한 앱에서.
일정(Day Anchor)·자동화 연동은 Phase 3 자리만 마련해 두었습니다.

## 기능

| 탭 | 내용 |
|----|------|
| 홈 | 시사 Top3 + 국제 하이라이트 2 + 영어 레슨 1 |
| 시사 | RSS 기반 한글 브리핑 (제목 / 왜 중요한지 / 원문 링크) |
| 국제 | 이슈 카드 (지역 · 상황 · 키워드) |
| 영어 | 발췌 레슨 + 어휘 복습 큐 |
| 자동화 | blog_naver / job-fit-radar 실행 명령 (후순위) |
| 일정 | Day Anchor 딥링크 (후순위) |

**저작권**: 공식 RSS의 제목·요약·링크만 사용하고, LLM으로 재가공합니다. 원문 전문 재게시 없음.

## 스택

- Next.js 15 (App Router) + TypeScript + Tailwind
- Prisma + SQLite (로컬) / `supabase/schema.sql` (Postgres 이전용)
- Gemini (기본) 또는 OpenAI
- Vercel Cron → `GET /api/cron/briefing` (UTC 22:00 = KST 07:00)

## 시작하기

```bash
cd /Users/kangbanseok/life-assistant
npm install
npx prisma db push
npm run dev
```

브라우저에서 `http://localhost:3000` → **오늘 브리핑 생성**.

### 환경 변수 (`.env`)

```bash
DATABASE_URL="file:./dev.db"
GEMINI_API_KEY=          # 권장
# OPENAI_API_KEY=
# AI_PROVIDER=gemini
CRON_SECRET=             # 배포 시 Cron 보호
NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_ANON_KEY=
```

AI 키가 없어도 RSS 기반 플레이스홀더 브리핑이 생성됩니다.

## API

- `POST /api/briefing/generate` — 수동 생성
- `GET /api/cron/briefing` — Cron (`Authorization: Bearer $CRON_SECRET`)
- `POST /api/english/review` — 어휘 상태 변경

## 배포

```bash
npx vercel --prod
```

Vercel에 `CRON_SECRET`, `GEMINI_API_KEY`, `DATABASE_URL`을 설정하세요.
서버리스에서는 SQLite 대신 **Postgres**(Neon/Supabase) `DATABASE_URL`을 권장합니다.
`vercel.json`에 매일 Cron이 등록되어 있습니다.
