import { describe, expect, it } from "vitest";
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
});
