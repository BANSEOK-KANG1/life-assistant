"use client";

import { useState } from "react";
import { createClient, isSupabaseConfigured } from "@/lib/supabase/client";

export default function LoginPage() {
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const configured = isSupabaseConfigured();

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!configured) {
      setMessage("Supabase가 설정되지 않았습니다. 로컬 모드로 홈에서 바로 사용하세요.");
      return;
    }
    setLoading(true);
    setMessage(null);
    try {
      const supabase = createClient();
      const { error } = await supabase.auth.signInWithOtp({
        email,
        options: { emailRedirectTo: `${window.location.origin}/` },
      });
      if (error) throw error;
      setMessage("매직 링크를 이메일로 보냈습니다.");
    } catch (err) {
      setMessage(err instanceof Error ? err.message : "로그인 실패");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="space-y-5">
      <header>
        <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[var(--muted)]">
          Account
        </p>
        <h1 className="font-[family-name:var(--font-display)] text-2xl font-semibold">
          로그인
        </h1>
        <p className="mt-1 text-sm text-[var(--muted)]">
          Supabase 매직 링크. 키가 없으면 로컬 프로필로 동작합니다.
        </p>
      </header>

      <form
        onSubmit={onSubmit}
        className="space-y-3 rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-4"
      >
        <label className="block text-sm font-medium">
          이메일
          <input
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="mt-1 w-full rounded-xl border border-[var(--border)] bg-white px-3 py-2 text-sm outline-none focus:border-[var(--accent)]"
            placeholder="you@example.com"
          />
        </label>
        <button
          type="submit"
          disabled={loading}
          className="w-full rounded-xl bg-[var(--accent)] py-3 text-sm font-semibold text-white disabled:opacity-60"
        >
          {loading ? "보내는 중…" : "매직 링크 받기"}
        </button>
        {message ? <p className="text-xs text-[var(--muted)]">{message}</p> : null}
      </form>
    </main>
  );
}
