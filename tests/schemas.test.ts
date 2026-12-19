import { describe, expect, it } from "vitest";
import { DEMO_PROJECTS } from "@/lib/demo-data";
import { YOUTUBE_TITLE_MAX_LENGTH } from "@/lib/constants";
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
    expect(systemInstruction).toContain("NEVER fabricate");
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

describe("YouTube title length enforcement", () => {
  it("rejects titles exceeding YOUTUBE_TITLE_MAX_LENGTH in ReleaseKitSchema", () => {
    const tooLong = "x".repeat(YOUTUBE_TITLE_MAX_LENGTH + 1);
    const res = ReleaseKitSchema.safeParse({
      youtubeTitles: [tooLong, "Valid Title", "Another Valid Title"],
      youtubeDescription: "Description",
      instagramCaption: "Caption",
      tweetText: "Tweet",
      hashtags: ["#test"],
    });
    expect(res.success).toBe(false);
  });

  it("accepts titles at exactly YOUTUBE_TITLE_MAX_LENGTH", () => {
    const exactLength = "x".repeat(YOUTUBE_TITLE_MAX_LENGTH);
    const res = ReleaseKitSchema.safeParse({
      youtubeTitles: [
        exactLength,
        "Valid Title Two",
        "Valid Title Three",
        "Valid Title Four",
        "Valid Title Five",
      ],
      youtubeDescription: "This is a valid YouTube description with enough characters to pass validation",
      instagramCaption: "Valid Instagram caption",
      hashtags: ["#test", "#film", "#short", "#indie", "#cinema", "#art"],
      shortFormConcept: {
        hook: "Hook",
        concept: "Concept text",
        visualSequence: "Visual sequence",
        cta: "CTA text",
      },
      thumbnailConcept: {
        subject: "Subject",
        composition: "Composition",
        lighting: "Lighting",
        palette: "Palette",
      },
      thumbnailPrompt: "Thumbnail prompt",
      pinnedComment: "Comment",
    });
    expect(res.success).toBe(true);
  });

  it("rejects sample titles exceeding YOUTUBE_TITLE_MAX_LENGTH in CreativeDirectionSchema", () => {
    const tooLong = "x".repeat(YOUTUBE_TITLE_MAX_LENGTH + 1);
    const res = DirectionsResponseSchema.safeParse({
      directions: [
        {
          name: "Test Direction",
          angle: "Test angle",
          sampleTitle: tooLong,
          sampleDescription: "Test description",
          whyItWorks: "It works",
        },
      ],
    });
    expect(res.success).toBe(false);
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
