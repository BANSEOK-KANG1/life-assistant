import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { ensureDatabase } from "@/lib/db";

export async function POST(req: Request) {
  await ensureDatabase();
  const body = (await req.json()) as { id?: string; status?: string };
  if (!body.id || !body.status) {
    return NextResponse.json({ error: "id and status required" }, { status: 400 });
  }
  const allowed = new Set(["new", "learning", "review", "done"]);
  if (!allowed.has(body.status)) {
    return NextResponse.json({ error: "invalid status" }, { status: 400 });
  }

  const nextReviewAt =
    body.status === "done"
      ? null
      : new Date(Date.now() + (body.status === "review" ? 2 : 1) * 24 * 60 * 60 * 1000);

  await prisma.englishItem.update({
    where: { id: body.id },
    data: { status: body.status, nextReviewAt },
  });

  return NextResponse.json({ ok: true });
}
