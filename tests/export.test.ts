import { describe, expect, it } from "vitest";
import { validateReleaseKitTitles, validateYouTubeTitle } from "@/lib/constants";
import { DEMO_PROJECTS } from "@/lib/demo-data";
import {
  formatReleaseKitJson,
  formatReleaseKitMarkdown,
  formatReleaseKitPlainText,
  type ExportPayload,
} from "@/lib/export";

function makePayload(): ExportPayload {
  const demo = DEMO_PROJECTS["frequency-404"];
  return {
    projectName: demo.label,
    isDemo: true,
    brief: demo.brief,
    direction: demo.directions[0],
    releaseKit: {
      ...demo.releaseKit,
      youtubeTitles: [
        "Edited Custom Title For Export Check",
        ...demo.releaseKit.youtubeTitles.slice(1),
      ],
    },
    selectedTitleIndex: 0,
    exportedAt: "2026-12-19T12:00:00.000Z",
  };
}

describe("Export formatters", () => {
  it("includes latest edited content and selected title in Markdown export", () => {
    const md = formatReleaseKitMarkdown(makePayload());
    expect(md).toContain("# Frequency 404");
    expect(md).toContain("Curated Sample Mode");
    expect(md).toContain("Found Transmission");
    expect(md).toContain("Edited Custom Title For Export Check *(Selected)*");
    expect(md).toContain("## Thumbnail AI Image Prompt");
    expect(md).toContain("## Pinned YouTube Comment");
  });

  it("formats plain text cleanly", () => {
    const txt = formatReleaseKitPlainText(makePayload());
    expect(txt).toContain("AFTERCUT RELEASE KIT: FREQUENCY 404");
    expect(txt).toContain("Edited Custom Title For Export Check [SELECTED]");
    expect(txt).toContain("HASHTAGS");
  });

  it("produces valid JSON with brief, direction, selectedTitle, and releaseKit", () => {
    const raw = formatReleaseKitJson(makePayload());
    const parsed = JSON.parse(raw);
    expect(parsed.brand).toBe("AfterCut");
    expect(parsed.selectedTitle).toBe("Edited Custom Title For Export Check");
    expect(parsed.selectedDirection.name).toBe("Found Transmission");
    expect(parsed.releaseKit.youtubeTitles).toHaveLength(5);
  });

  it("rejects empty, whitespace-only, too-short, and over-limit titles across all export formats", () => {
    const cases = ["", "   ", "ab", "a".repeat(101)];
    for (const badTitle of cases) {
      const payload = makePayload();
      payload.releaseKit.youtubeTitles[0] = badTitle;
      expect(() => formatReleaseKitMarkdown(payload)).toThrow();
      expect(() => formatReleaseKitPlainText(payload)).toThrow();
      expect(() => formatReleaseKitJson(payload)).toThrow();
    }
  });

  it("blocks export when a non-selected title is invalid", () => {
    const payload = makePayload();
    payload.selectedTitleIndex = 0;
    payload.releaseKit.youtubeTitles[3] = "a".repeat(101);
    expect(() => formatReleaseKitMarkdown(payload)).toThrow(/Title #4/);
    expect(() => formatReleaseKitPlainText(payload)).toThrow(/Title #4/);
    expect(() => formatReleaseKitJson(payload)).toThrow(/Title #4/);
  });

  it("accepts boundary valid lengths (3, 99, 100) and Unicode titles", () => {
    for (const validTitle of ["Run", "a".repeat(99), "a".repeat(100), "ಬೆಂಗಳೂರು ಕೊನೆಯ ಬಸ್"]) {
      expect(validateYouTubeTitle(validTitle).valid).toBe(true);
      const payload = makePayload();
      payload.releaseKit.youtubeTitles[0] = validTitle;
      expect(() => formatReleaseKitMarkdown(payload)).not.toThrow();
      expect(() => formatReleaseKitPlainText(payload)).not.toThrow();
      expect(() => formatReleaseKitJson(payload)).not.toThrow();
    }
    const validation = validateReleaseKitTitles(["Run", "a".repeat(100)], 0);
    expect(validation.valid).toBe(true);
  });
});
