import type { EnglishLesson, NewsItem, WorldIssue } from "@/lib/types";

export function SectionHeader({
  eyebrow,
  title,
  href,
}: {
  eyebrow: string;
  title: string;
  href?: string;
}) {
  return (
    <div className="mb-3 flex items-end justify-between gap-3">
      <div>
        <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[var(--muted)]">
          {eyebrow}
        </p>
        <h2 className="text-lg font-semibold tracking-tight">{title}</h2>
      </div>
      {href ? (
        <a href={href} className="text-xs font-medium text-[var(--accent)]">
          더보기
        </a>
      ) : null}
    </div>
  );
}

export function NewsCard({ item }: { item: NewsItem }) {
  return (
    <a
      href={item.url}
      target="_blank"
      rel="noopener noreferrer"
      className="block rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-4 transition hover:border-[var(--accent)]"
    >
      <p className="text-[11px] font-medium text-[var(--muted)]">{item.sourceName}</p>
      <h3 className="mt-1 text-[15px] font-semibold leading-snug">{item.title}</h3>
      <p className="mt-2 text-sm leading-relaxed text-[var(--muted-fg)]">{item.whyItMatters}</p>
    </a>
  );
}

export function WorldCard({ issue }: { issue: WorldIssue }) {
  return (
    <a
      href={issue.url}
      target="_blank"
      rel="noopener noreferrer"
      className="block rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-4 transition hover:border-[var(--accent)]"
    >
      <div className="flex flex-wrap items-center gap-2">
        <span className="rounded-full bg-[var(--accent-soft)] px-2 py-0.5 text-[11px] font-semibold text-[var(--accent)]">
          {issue.region}
        </span>
        <span className="text-[11px] text-[var(--muted)]">{issue.sourceName}</span>
      </div>
      <h3 className="mt-2 text-[15px] font-semibold leading-snug">{issue.title}</h3>
      <p className="mt-2 text-sm text-[var(--muted-fg)]">{issue.situation}</p>
      <p className="mt-1 text-sm text-[var(--foreground)]">{issue.whyWatch}</p>
      <div className="mt-3 flex flex-wrap gap-1.5">
        {issue.keywords.map((k) => (
          <span
            key={k}
            className="rounded-md bg-[var(--chip)] px-2 py-0.5 text-[11px] text-[var(--muted-fg)]"
          >
            #{k}
          </span>
        ))}
      </div>
    </a>
  );
}

export function EnglishLessonCard({ lesson }: { lesson: EnglishLesson }) {
  return (
    <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-4">
      <p className="text-[11px] font-medium text-[var(--muted)]">Today&apos;s lesson</p>
      <h3 className="mt-1 text-[15px] font-semibold leading-snug">{lesson.title}</h3>
      <blockquote className="mt-3 border-l-2 border-[var(--accent)] pl-3 text-sm leading-relaxed italic text-[var(--muted-fg)]">
        {lesson.excerptEn}
      </blockquote>
      <p className="mt-3 text-sm leading-relaxed">{lesson.translationKo}</p>
      <div className="mt-4">
        <p className="text-xs font-semibold uppercase tracking-wide text-[var(--muted)]">
          Vocab
        </p>
        <ul className="mt-2 space-y-1.5">
          {lesson.vocab.map((v) => (
            <li key={v.word} className="flex gap-2 text-sm">
              <span className="font-semibold text-[var(--accent)]">{v.word}</span>
              <span className="text-[var(--muted-fg)]">{v.meaning}</span>
            </li>
          ))}
        </ul>
      </div>
      <div className="mt-4 rounded-xl bg-[var(--chip)] p-3">
        <p className="text-xs font-semibold text-[var(--accent)]">Pattern · {lesson.pattern.name}</p>
        <p className="mt-1 text-sm text-[var(--muted-fg)]">{lesson.pattern.explanation}</p>
        <p className="mt-2 text-sm font-medium">{lesson.pattern.exampleEn}</p>
        <p className="text-sm text-[var(--muted-fg)]">{lesson.pattern.exampleKo}</p>
      </div>
      {lesson.sourceUrl && lesson.sourceUrl !== "#" ? (
        <a
          href={lesson.sourceUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="mt-3 inline-block text-xs font-medium text-[var(--accent)]"
        >
          원문 보기 →
        </a>
      ) : null}
    </div>
  );
}

export function EmptyState({ title, body }: { title: string; body: string }) {
  return (
    <div className="rounded-2xl border border-dashed border-[var(--border)] bg-[var(--surface)]/60 px-4 py-10 text-center">
      <p className="font-semibold">{title}</p>
      <p className="mt-2 text-sm text-[var(--muted)]">{body}</p>
    </div>
  );
}

export function ComingSoon({
  title,
  links,
}: {
  title: string;
  links: { label: string; href: string; note?: string }[];
}) {
  return (
    <div className="space-y-4">
      <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5">
        <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[var(--muted)]">
          Phase 3
        </p>
        <h2 className="mt-1 text-xl font-semibold">{title}</h2>
        <p className="mt-2 text-sm text-[var(--muted-fg)]">
          기존 도구 연동은 후순위입니다. 지금은 바로가기와 실행 명령만 제공합니다.
        </p>
      </div>
      <ul className="space-y-3">
        {links.map((link) => (
          <li
            key={link.href}
            className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-4"
          >
            <a
              href={link.href}
              target="_blank"
              rel="noopener noreferrer"
              className="font-semibold text-[var(--accent)]"
            >
              {link.label}
            </a>
            {link.note ? (
              <p className="mt-1 text-sm text-[var(--muted-fg)]">{link.note}</p>
            ) : null}
          </li>
        ))}
      </ul>
    </div>
  );
}
