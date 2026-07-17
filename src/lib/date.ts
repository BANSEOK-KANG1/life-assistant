const DEFAULT_TZ = "Asia/Seoul";

function resolveTimeZone(preferred?: string): string {
  const candidate = (preferred || process.env.APP_TZ || process.env.TZ || DEFAULT_TZ).trim();
  if (!candidate || candidate.startsWith(":")) return DEFAULT_TZ;
  try {
    new Intl.DateTimeFormat("en-CA", { timeZone: candidate });
    return candidate;
  } catch {
    return DEFAULT_TZ;
  }
}

/** Local calendar date YYYY-MM-DD (default Asia/Seoul). */
export function todayDateString(timeZone?: string): string {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: resolveTimeZone(timeZone),
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(new Date());
}
