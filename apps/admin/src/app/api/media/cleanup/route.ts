import { NextRequest, NextResponse } from "next/server";
import { retryMediaCleanupJobs } from "@/lib/media-lifecycle";

export async function GET(request: NextRequest) {
  const secret = process.env.CRON_SECRET;
  if (!secret || request.headers.get("authorization") !== `Bearer ${secret}`) {
    return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
  }
  try {
    return NextResponse.json(await retryMediaCleanupJobs());
  } catch (error) {
    console.error("Media cleanup cron error:", error);
    return NextResponse.json({ message: "Cleanup failed" }, { status: 500 });
  }
}
