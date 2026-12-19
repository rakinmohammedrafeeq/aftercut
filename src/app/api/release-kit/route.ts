import { NextResponse } from "next/server";
import { generateReleaseKit, StudioApiError } from "@/lib/gemini";
import { checkBestEffortRateLimit, getClientKey } from "@/lib/rate-limit";
import { ReleaseKitRequestSchema } from "@/lib/schemas";

export const dynamic = "force-dynamic";
export const maxDuration = 60;

export async function POST(request: Request) {
  if (!checkBestEffortRateLimit(getClientKey(request))) {
    return NextResponse.json(
      {
        error: "Too many requests in a short window. Please wait a moment and try again.",
        code: "RATE_LIMITED",
      },
      { status: 429 }
    );
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { error: "Invalid JSON request body.", code: "VALIDATION_ERROR" },
      { status: 400 }
    );
  }

  const parsed = ReleaseKitRequestSchema.safeParse(body);
  if (!parsed.success) {
    const firstIssue = parsed.error.issues[0]?.message || "Invalid release kit request.";
    return NextResponse.json(
      { error: firstIssue, code: "VALIDATION_ERROR" },
      { status: 400 }
    );
  }

  try {
    const releaseKit = await generateReleaseKit(parsed.data.brief, parsed.data.direction);
    return NextResponse.json({ releaseKit });
  } catch (err) {
    if (err instanceof StudioApiError) {
      return NextResponse.json({ error: err.message, code: err.code }, { status: err.status });
    }
    return NextResponse.json(
      { error: "Unexpected error generating the release kit.", code: "UPSTREAM_ERROR" },
      { status: 500 }
    );
  }
}
