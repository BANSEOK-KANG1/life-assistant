"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

export function GenerateBriefingButton({
  variant = "light",
}: {
  variant?: "hero" | "light";
}) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState<string | null>(null);

  async function onClick() {
    setLoading(true);
    setMessage(null);
    try {
      const res = await fetch("/api/briefing/generate", {
        method: "POST",
        cache: "no-store",
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "생성 실패");
      setMessage(
        `${data.date} 브리핑 완료 · 시사 ${data.newsCount} · 국제 ${data.worldCount}`,
      );
      router.refresh();
    } catch (e) {
      setMessage(e instanceof Error ? e.message : "생성 실패");
    } finally {
      setLoading(false);
    }
  }

  const btnClass =
    variant === "hero"
      ? "rounded-xl bg-white/15 px-4 py-3 text-sm font-semibold text-white ring-1 ring-white/30 transition hover:bg-white/25 disabled:opacity-60"
      : "rounded-xl bg-[var(--accent)] px-4 py-3 text-sm font-semibold text-white transition hover:opacity-90 disabled:opacity-60";

  const msgClass =
    variant === "hero" ? "text-xs text-white/75" : "text-xs text-[var(--muted)]";

  return (
    <div className="flex flex-col gap-2">
      <button type="button" onClick={onClick} disabled={loading} className={btnClass}>
        {loading ? "RSS 수집·정리 중… (최대 1분)" : "브리핑 다시 만들기"}
      </button>
      {message ? <p className={msgClass}>{message}</p> : null}
    </div>
  );
}
