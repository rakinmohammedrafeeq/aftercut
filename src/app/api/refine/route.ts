import { NextResponse } from "next/server";
import { refineReleaseKitSection, StudioApiError } from "@/lib/gemini";
import { checkBestEffortRateLimit, getClientKey } from "@/lib/rate-limit";
import { RefineRequestSchema } from "@/lib/schemas";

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

  const parsed = RefineRequestSchema.safeParse(body);
  if (!parsed.success) {
    const firstIssue = parsed.error.issues[0]?.message || "Invalid refinement request.";
    return NextResponse.json(
      { error: firstIssue, code: "VALIDATION_ERROR" },
      { status: 400 }
    );
  }

  if (parsed.data.action === "custom" && !parsed.data.customInstruction?.trim()) {
    return NextResponse.json(
      { error: "Enter a custom instruction before refining.", code: "VALIDATION_ERROR" },
      { status: 400 }
    );
  }

  try {
    const value = await refineReleaseKitSection({
      brief: parsed.data.brief,
      direction: parsed.data.direction,
      section: parsed.data.section,
      action: parsed.data.action,
      customInstruction: parsed.data.customInstruction,
      currentValue: parsed.data.currentValue,
    });
    return NextResponse.json({ section: parsed.data.section, value });
  } catch (err) {
    if (err instanceof StudioApiError) {
      return NextResponse.json({ error: err.message, code: err.code }, { status: err.status });
    }
    return NextResponse.json(
      { error: "Unexpected error refining this section.", code: "UPSTREAM_ERROR" },
      { status: 500 }
    );
  }
}
