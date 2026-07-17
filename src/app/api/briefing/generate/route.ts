import { NextResponse } from "next/server";
import { generateDailyBriefings } from "@/lib/pipeline";

export const runtime = "nodejs";
export const maxDuration = 120;

export async function POST() {
  try {
    const result = await generateDailyBriefings();
    return NextResponse.json({
      ok: true,
      date: result.date,
      newsCount: result.newsPayload.items.length,
      worldCount: result.worldPayload.issues.length,
      home: result.homePayload,
    });
  } catch (e) {
    console.error(e);
    return NextResponse.json(
      { error: e instanceof Error ? e.message : "생성 실패" },
      { status: 500 },
    );
  }
}
