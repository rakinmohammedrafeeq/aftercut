import { NextResponse } from "next/server";
import { getActiveModelName, isGeminiConfigured } from "@/lib/gemini";

export const dynamic = "force-dynamic";

export async function GET() {
  return NextResponse.json({
    geminiConfigured: isGeminiConfigured(),
    model: getActiveModelName(),
  });
}
