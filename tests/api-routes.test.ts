import { beforeEach, describe, expect, it, vi } from "vitest";
import { DEMO_PROJECTS } from "@/lib/demo-data";

const mocks = vi.hoisted(() => ({
  generateDirections: vi.fn(),
  generateReleaseKit: vi.fn(),
  refineReleaseKitSection: vi.fn(),
}));

vi.mock("@/lib/gemini", async () => {
  const actual = await vi.importActual<typeof import("@/lib/gemini")>("@/lib/gemini");
  return {
    ...actual,
    generateDirections: mocks.generateDirections,
    generateReleaseKit: mocks.generateReleaseKit,
    refineReleaseKitSection: mocks.refineReleaseKitSection,
  };
});

import { POST as directionsPost } from "@/app/api/directions/route";
import { POST as releaseKitPost } from "@/app/api/release-kit/route";
import { POST as refinePost } from "@/app/api/refine/route";
import { isRetryableProviderError, mapProviderError, StudioApiError } from "@/lib/gemini";

function makeJsonRequest(url: string, body: unknown): Request {
  return new Request(url, {
    method: "POST",
    headers: { "Content-Type": "application/json", "x-forwarded-for": `10.0.0.${Math.floor(Math.random() * 200)}` },
    body: JSON.stringify(body),
  });
}

describe("API Routes", () => {
  beforeEach(() => {
    mocks.generateDirections.mockReset();
    mocks.generateReleaseKit.mockReset();
    mocks.refineReleaseKitSection.mockReset();
  });

  it("POST /api/directions returns 3 directions on valid brief", async () => {
    const demo = DEMO_PROJECTS["frequency-404"];
    mocks.generateDirections.mockResolvedValueOnce(demo.directions);

    const res = await directionsPost(
      makeJsonRequest("http://localhost/api/directions", { brief: demo.brief })
    );
    expect(res.status).toBe(200);
    const data = await res.json();
    expect(data.directions).toHaveLength(3);
  });

  it("POST /api/directions rejects invalid brief with 400", async () => {
    const res = await directionsPost(
      makeJsonRequest("http://localhost/api/directions", {
        brief: { contentType: "film", title: "", concept: "short" },
      })
    );
    expect(res.status).toBe(400);
    const data = await res.json();
    expect(data.code).toBe("VALIDATION_ERROR");
  });

  it("POST /api/directions surfaces MISSING_API_KEY cleanly as 503", async () => {
    const demo = DEMO_PROJECTS["frequency-404"];
    mocks.generateDirections.mockRejectedValueOnce(
      new StudioApiError("Missing key", "MISSING_API_KEY", 503)
    );

    const res = await directionsPost(
      makeJsonRequest("http://localhost/api/directions", { brief: demo.brief })
    );
    expect(res.status).toBe(503);
    const data = await res.json();
    expect(data.code).toBe("MISSING_API_KEY");
  });

  it("POST /api/release-kit returns full kit on valid request", async () => {
    const demo = DEMO_PROJECTS["midnight-letters"];
    mocks.generateReleaseKit.mockResolvedValueOnce(demo.releaseKit);

    const res = await releaseKitPost(
      makeJsonRequest("http://localhost/api/release-kit", {
        brief: demo.brief,
        direction: demo.directions[0],
      })
    );
    expect(res.status).toBe(200);
    const data = await res.json();
    expect(data.releaseKit.youtubeTitles).toHaveLength(5);
  });

  it("POST /api/refine requires customInstruction when action is custom", async () => {
    const demo = DEMO_PROJECTS["midnight-letters"];
    const res = await refinePost(
      makeJsonRequest("http://localhost/api/refine", {
        brief: demo.brief,
        direction: demo.directions[0],
        section: "instagramCaption",
        action: "custom",
        currentValue: demo.releaseKit.instagramCaption,
      })
    );
    expect(res.status).toBe(400);
  });

  it("POST /api/refine returns refined section value", async () => {
    const demo = DEMO_PROJECTS["midnight-letters"];
    mocks.refineReleaseKitSection.mockResolvedValueOnce("Shorter, sharper caption.");

    const res = await refinePost(
      makeJsonRequest("http://localhost/api/refine", {
        brief: demo.brief,
        direction: demo.directions[0],
        section: "instagramCaption",
        action: "shorter",
        currentValue: demo.releaseKit.instagramCaption,
      })
    );
    expect(res.status).toBe(200);
    const data = await res.json();
    expect(data.section).toBe("instagramCaption");
    expect(data.value).toBe("Shorter, sharper caption.");
  });
});

describe("Gemini provider error handling", () => {
  it("maps 503 high demand errors to PROVIDER_UNAVAILABLE and marks them retryable", () => {
    const rawError = Object.assign(
      new Error("This model is currently experiencing high demand."),
      { status: 503 }
    );
    expect(isRetryableProviderError(rawError)).toBe(true);
    const mapped = mapProviderError(rawError);
    expect(mapped.code).toBe("PROVIDER_UNAVAILABLE");
    expect(mapped.status).toBe(503);
  });

  it("maps 404 model errors to MODEL_UNAVAILABLE and does not retry them", () => {
    const rawError = Object.assign(
      new Error("Model models/gemini-2.5-flash is no longer available."),
      { status: 404 }
    );
    expect(isRetryableProviderError(rawError)).toBe(false);
    const mapped = mapProviderError(rawError);
    expect(mapped.code).toBe("MODEL_UNAVAILABLE");
    expect(mapped.status).toBe(404);
  });

  it("maps 429 quota errors to RATE_LIMITED and does not retry them", () => {
    const rawError = Object.assign(new Error("RESOURCE_EXHAUSTED quota exceeded"), { status: 429 });
    expect(isRetryableProviderError(rawError)).toBe(false);
    const mapped = mapProviderError(rawError);
    expect(mapped.code).toBe("RATE_LIMITED");
    expect(mapped.status).toBe(429);
  });

  it("maps 401 and 403 errors to INVALID_API_KEY and does not retry them", () => {
    const err401 = Object.assign(new Error("API key not valid"), { status: 401 });
    expect(isRetryableProviderError(err401)).toBe(false);
    expect(mapProviderError(err401).code).toBe("INVALID_API_KEY");
    expect(mapProviderError(err401).status).toBe(401);

    const err403 = Object.assign(new Error("PERMISSION_DENIED"), { status: 403 });
    expect(isRetryableProviderError(err403)).toBe(false);
    expect(mapProviderError(err403).code).toBe("INVALID_API_KEY");
    expect(mapProviderError(err403).status).toBe(403);
  });

  it("maps timeout errors cleanly", () => {
    const err = new Error("Request aborted due to timeout");
    const mapped = mapProviderError(err);
    expect(mapped.code).toBe("TIMEOUT");
    expect(mapped.status).toBe(504);
  });
});
