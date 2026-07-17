/** Local calendar date YYYY-MM-DD in Asia/Seoul-ish (server local or TZ env). */
export function todayDateString(timeZone = process.env.TZ || "Asia/Seoul"): string {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(new Date());
}
