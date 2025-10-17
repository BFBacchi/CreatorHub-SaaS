import { NextResponse } from "next/server";
import { sendEmail } from "@/lib/emails";
import { weeklySummary } from "@/emails/templates";

export async function GET() {
  // Placeholder: iterate creators and compute metrics
  await sendEmail("creator@example.com", "Resumen semanal", weeklySummary({ views: 1000, subscribers: 25, revenue: "$230" }));
  return NextResponse.json({ ok: true });
}

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
