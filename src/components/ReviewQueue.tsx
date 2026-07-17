"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

type Item = {
  id: string;
  word: string;
  meaning: string;
  status: string;
  exampleEn: string | null;
  exampleKo: string | null;
};

export function ReviewQueue({ items }: { items: Item[] }) {
  const router = useRouter();
  const [busy, setBusy] = useState<string | null>(null);

  async function updateStatus(id: string, status: string) {
    setBusy(id);
    try {
      await fetch("/api/english/review", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id, status }),
      });
      router.refresh();
    } finally {
      setBusy(null);
    }
  }

  if (!items.length) {
    return (
      <p className="text-sm text-[var(--muted)]">
        아직 복습할 단어가 없습니다. 브리핑을 생성하면 어휘가 쌓입니다.
      </p>
    );
  }

  return (
    <ul className="space-y-3">
      {items.map((item) => (
        <li
          key={item.id}
          className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-4"
        >
          <div className="flex items-start justify-between gap-3">
            <div>
              <p className="text-base font-semibold">{item.word}</p>
              <p className="text-sm text-[var(--muted-fg)]">{item.meaning}</p>
              {item.exampleEn ? (
                <p className="mt-2 text-xs text-[var(--muted)]">{item.exampleEn}</p>
              ) : null}
            </div>
            <span className="rounded-full bg-[var(--chip)] px-2 py-0.5 text-[10px] font-semibold uppercase text-[var(--muted)]">
              {item.status}
            </span>
          </div>
          <div className="mt-3 flex flex-wrap gap-2">
            <button
              type="button"
              disabled={busy === item.id}
              onClick={() => updateStatus(item.id, "learning")}
              className="rounded-lg border border-[var(--border)] px-3 py-1.5 text-xs font-medium"
            >
              학습 중
            </button>
            <button
              type="button"
              disabled={busy === item.id}
              onClick={() => updateStatus(item.id, "review")}
              className="rounded-lg border border-[var(--border)] px-3 py-1.5 text-xs font-medium"
            >
              복습
            </button>
            <button
              type="button"
              disabled={busy === item.id}
              onClick={() => updateStatus(item.id, "done")}
              className="rounded-lg bg-[var(--accent)] px-3 py-1.5 text-xs font-semibold text-white"
            >
              완료
            </button>
          </div>
        </li>
      ))}
    </ul>
  );
}
