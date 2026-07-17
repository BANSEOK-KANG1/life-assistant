export default function Loading() {
  return (
    <main className="space-y-4 py-10">
      <div className="h-40 animate-pulse rounded-3xl bg-[var(--chip)]" />
      <div className="h-24 animate-pulse rounded-2xl bg-[var(--chip)]" />
      <div className="h-24 animate-pulse rounded-2xl bg-[var(--chip)]" />
      <p className="text-center text-sm text-[var(--muted)]">
        오늘 브리핑을 준비하는 중…
      </p>
    </main>
  );
}
