import { NextResponse } from "next/server";
import { generateDailyBriefings } from "@/lib/pipeline";

export const runtime = "nodejs";
export const maxDuration = 120;

function authorized(req: Request) {
  const secret = process.env.CRON_SECRET;
  if (!secret) return true;
  const header = req.headers.get("authorization");
  return header === `Bearer ${secret}`;
}

export async function GET(req: Request) {
  if (!authorized(req)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  try {
    const result = await generateDailyBriefings();
    return NextResponse.json({
      ok: true,
      date: result.date,
      news: result.newsPayload.items.length,
      world: result.worldPayload.issues.length,
      english: Boolean(result.englishPayload.lesson),
    });
  } catch (e) {
    console.error(e);
    return NextResponse.json(
      { error: e instanceof Error ? e.message : "briefing failed" },
      { status: 500 },
    );
  }
}

export async function POST(req: Request) {
  return GET(req);
}
