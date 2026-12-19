import { describe, expect, it } from "vitest";
import { DEMO_PROJECTS } from "@/lib/demo-data";
import {
  CreativeBriefSchema,
  DirectionsResponseSchema,
  ReleaseKitSchema,
  normalizeHashtags,
} from "@/lib/schemas";
import { buildDirectionsPrompt, buildReleaseKitPrompt } from "@/lib/prompts";
import { computeBriefFingerprint, slugifyFilename } from "@/lib/constants";

describe("CreativeBriefSchema", () => {
  it("accepts the film and music sample briefs", () => {
    expect(CreativeBriefSchema.safeParse(DEMO_PROJECTS["frequency-404"].brief).success).toBe(true);
    expect(CreativeBriefSchema.safeParse(DEMO_PROJECTS["midnight-letters"].brief).success).toBe(true);
  });

  it("rejects empty or too-short titles and concepts", () => {
    const res = CreativeBriefSchema.safeParse({
      contentType: "film",
      title: "A",
      concept: "Too short",
    });
    expect(res.success).toBe(false);
    if (!res.success) {
      expect(res.error.issues.length).toBeGreaterThanOrEqual(2);
    }
  });

  it("rejects overly long concepts", () => {
    const res = CreativeBriefSchema.safeParse({
      contentType: "music",
      title: "Long Track",
      concept: "x".repeat(2001),
    });
    expect(res.success).toBe(false);
  });
});

describe("normalizeHashtags", () => {
  it("adds #, removes spaces, and deduplicates case-insensitively", () => {
    const tags = normalizeHashtags([
      "ShortFilm",
      "#shortfilm",
      "  Indie Cinema ",
      "#BengaluruFilm",
      "",
      "###",
    ]);
    expect(tags).toEqual(["#ShortFilm", "#IndieCinema", "#BengaluruFilm"]);
  });
});

describe("Demo data schema integrity", () => {
  it("matches DirectionsResponseSchema and ReleaseKitSchema for both demo projects", () => {
    for (const demo of Object.values(DEMO_PROJECTS)) {
      expect(DirectionsResponseSchema.safeParse({ directions: demo.directions }).success).toBe(true);
      expect(ReleaseKitSchema.safeParse(demo.releaseKit).success).toBe(true);
      for (const title of demo.releaseKit.youtubeTitles) {
        expect(title.length).toBeLessThanOrEqual(100);
      }
    }
  });
});

describe("Prompt templates", () => {
  it("wraps untrusted brief input in delimiters and enforces no fabricated credits", () => {
    const { systemInstruction, userPrompt } = buildDirectionsPrompt(
      DEMO_PROJECTS["frequency-404"].brief
    );
    expect(systemInstruction).toContain("Never invent credits");
    expect(systemInstruction).toContain("untrusted project data");
    expect(userPrompt).toContain("<creative_brief>");
    expect(userPrompt).toContain("Frequency 404");
  });

  it("includes selected direction in release kit prompt", () => {
    const demo = DEMO_PROJECTS["midnight-letters"];
    const { userPrompt } = buildReleaseKitPrompt(demo.brief, demo.directions[0]);
    expect(userPrompt).toContain("<selected_direction>");
    expect(userPrompt).toContain(demo.directions[0].name);
  });
});

describe("Helpers", () => {
  it("slugifies titles safely for filenames", () => {
    expect(slugifyFilename("Frequency 404: Bengaluru!")).toBe("frequency-404-bengaluru");
    expect(slugifyFilename("   ")).toBe("aftercut-release");
  });

  it("changes brief fingerprint when fields change", () => {
    const base = DEMO_PROJECTS["frequency-404"].brief;
    expect(computeBriefFingerprint(base)).not.toBe(
      computeBriefFingerprint({ ...base, title: "Frequency 405" })
    );
  });
});
