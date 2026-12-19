import { slugifyFilename } from "./constants";
import type { CreativeBrief, CreativeDirection, ReleaseKit } from "./types";

export interface ExportPayload {
  projectName: string;
  isDemo: boolean;
  brief: CreativeBrief;
  direction: CreativeDirection | null;
  releaseKit: ReleaseKit;
  selectedTitleIndex: number;
  exportedAt: string;
}

export function formatReleaseKitMarkdown(payload: ExportPayload): string {
  const { projectName, isDemo, brief, direction, releaseKit, selectedTitleIndex } = payload;
  
  // Validate that the selected title exists and is valid
  const selectedTitle = releaseKit.youtubeTitles[selectedTitleIndex];
  if (!selectedTitle || selectedTitle.trim().length < 3) {
    throw new Error("Cannot export: Selected YouTube title is empty or too short (min 3 characters)");
  }

  const lines: string[] = [
    `# ${brief.title || projectName}`,
    "",
    `> Generated with **AfterCut — AI Release Studio**${isDemo ? " (Curated Sample Mode)" : ""}`,
    "",
    "## Creative Brief",
    `- **Format:** ${brief.contentType === "film" ? "Short film" : "Music release"}`,
    brief.genre ? `- **Genre:** ${brief.genre}` : "",
    brief.mood ? `- **Mood:** ${brief.mood}` : "",
    brief.audience ? `- **Audience:** ${brief.audience}` : "",
    brief.language ? `- **Language:** ${brief.language}` : "",
    brief.creator ? `- **Artist / Director:** ${brief.creator}` : "",
    brief.releaseDate ? `- **Release Date:** ${brief.releaseDate}` : "",
    "",
    brief.concept,
    "",
  ];

  if (direction) {
    lines.push(
      "## Selected Creative Direction",
      `### ${direction.name}`,
      `- **Tone:** ${direction.tone}`,
      `- **Audience Hook:** ${direction.audienceHook}`,
      `- **Strategy:** ${direction.strategy}`,
      `- **Visual Direction:** ${direction.visualDirection}`,
      `- **Thumbnail Concept:** ${direction.thumbnailConcept}`,
      ""
    );
  }

  lines.push(
    "## YouTube Titles",
    ...releaseKit.youtubeTitles.map((title, i) =>
      `${i + 1}. ${title}${title === selectedTitle ? " *(Selected)*" : ""} (${title.length}/100)`
    ),
    "",
    "## YouTube Description",
    releaseKit.youtubeDescription,
    "",
    "## Hashtags",
    releaseKit.hashtags.join(" "),
    "",
    "## Instagram Caption",
    releaseKit.instagramCaption,
    "",
    "## Short-Form Video Concept (15–30s Plan)",
    `- **Opening Hook:** ${releaseKit.shortFormConcept.hook}`,
    `- **Concept:** ${releaseKit.shortFormConcept.concept}`,
    `- **Visual Sequence:**\n${releaseKit.shortFormConcept.visualSequence}`,
    `- **Call to Action:** ${releaseKit.shortFormConcept.cta}`,
    "",
    "## Thumbnail Concept",
    `- **Subject:** ${releaseKit.thumbnailConcept.subject}`,
    `- **Composition:** ${releaseKit.thumbnailConcept.composition}`,
    `- **Lighting:** ${releaseKit.thumbnailConcept.lighting}`,
    `- **Colour Palette:** ${releaseKit.thumbnailConcept.palette}`,
    releaseKit.thumbnailConcept.textOverlay
      ? `- **Text Overlay:** ${releaseKit.thumbnailConcept.textOverlay}`
      : `- **Text Overlay:** None`,
    "",
    "## Thumbnail AI Image Prompt",
    "```",
    releaseKit.thumbnailPrompt,
    "```",
    "",
    "## Pinned YouTube Comment",
    releaseKit.pinnedComment,
    ""
  );

  return lines.filter((line) => line !== "").join("\n").replace(/\n{3,}/g, "\n\n").trim() + "\n";
}

export function formatReleaseKitPlainText(payload: ExportPayload): string {
  const { brief, direction, releaseKit, selectedTitleIndex } = payload;
  
  // Validate that the selected title exists and is valid
  const selectedTitle = releaseKit.youtubeTitles[selectedTitleIndex];
  if (!selectedTitle || selectedTitle.trim().length < 3) {
    throw new Error("Cannot export: Selected YouTube title is empty or too short (min 3 characters)");
  }

  const divider = "----------------------------------------";
  const parts: string[] = [
    `AFTERCUT RELEASE KIT: ${(brief.title || payload.projectName).toUpperCase()}`,
    payload.isDemo ? "[Curated Sample Mode]" : "[Live Studio Release]",
    divider,
    `FORMAT: ${brief.contentType === "film" ? "Short film" : "Music release"}`,
    brief.genre ? `GENRE: ${brief.genre}` : "",
    brief.mood ? `MOOD: ${brief.mood}` : "",
    brief.language ? `LANGUAGE: ${brief.language}` : "",
    brief.creator ? `ARTIST / DIRECTOR: ${brief.creator}` : "",
    brief.releaseDate ? `RELEASE DATE: ${brief.releaseDate}` : "",
    "",
    `CONCEPT:\n${brief.concept}`,
    "",
  ];

  if (direction) {
    parts.push(
      divider,
      `CREATIVE DIRECTION: ${direction.name}`,
      `TONE: ${direction.tone}`,
      `HOOK: ${direction.audienceHook}`,
      `STRATEGY: ${direction.strategy}`,
      `VISUAL DIRECTION: ${direction.visualDirection}`,
      ""
    );
  }

  parts.push(
    divider,
    "YOUTUBE TITLES",
    ...releaseKit.youtubeTitles.map(
      (t, i) => `${i + 1}. ${t}${t === selectedTitle ? " [SELECTED]" : ""}`
    ),
    "",
    divider,
    "YOUTUBE DESCRIPTION",
    releaseKit.youtubeDescription,
    "",
    divider,
    "HASHTAGS",
    releaseKit.hashtags.join(" "),
    "",
    divider,
    "INSTAGRAM CAPTION",
    releaseKit.instagramCaption,
    "",
    divider,
    "SHORT-FORM VIDEO CONCEPT (15-30s PLAN)",
    `Hook: ${releaseKit.shortFormConcept.hook}`,
    `Concept: ${releaseKit.shortFormConcept.concept}`,
    `Visual Sequence:\n${releaseKit.shortFormConcept.visualSequence}`,
    `CTA: ${releaseKit.shortFormConcept.cta}`,
    "",
    divider,
    "THUMBNAIL CONCEPT",
    `Subject: ${releaseKit.thumbnailConcept.subject}`,
    `Composition: ${releaseKit.thumbnailConcept.composition}`,
    `Lighting: ${releaseKit.thumbnailConcept.lighting}`,
    `Palette: ${releaseKit.thumbnailConcept.palette}`,
    `Text Overlay: ${releaseKit.thumbnailConcept.textOverlay || "None"}`,
    "",
    divider,
    "THUMBNAIL AI PROMPT",
    releaseKit.thumbnailPrompt,
    "",
    divider,
    "PINNED YOUTUBE COMMENT",
    releaseKit.pinnedComment,
    ""
  );

  return parts.filter(Boolean).join("\n").trim() + "\n";
}

export function formatReleaseKitJson(payload: ExportPayload): string {
  // Validate that the selected title exists and is valid
  const selectedTitle = payload.releaseKit.youtubeTitles[payload.selectedTitleIndex];
  if (!selectedTitle || selectedTitle.trim().length < 3) {
    throw new Error("Cannot export: Selected YouTube title is empty or too short (min 3 characters)");
  }
  
  return JSON.stringify(
    {
      brand: "AfterCut",
      isDemo: payload.isDemo,
      exportedAt: payload.exportedAt,
      projectName: payload.projectName,
      brief: payload.brief,
      selectedDirection: payload.direction,
      selectedTitle: selectedTitle,
      releaseKit: payload.releaseKit,
    },
    null,
    2
  );
}

export function downloadExportFile(
  format: "md" | "txt" | "json",
  payload: ExportPayload
): string {
  const slug = slugifyFilename(payload.brief.title || payload.projectName);
  const filename = `${slug}-release-kit.${format}`;

  let content = "";
  let mimeType = "text/plain;charset=utf-8";

  if (format === "md") {
    content = formatReleaseKitMarkdown(payload);
    mimeType = "text/markdown;charset=utf-8";
  } else if (format === "txt") {
    content = formatReleaseKitPlainText(payload);
    mimeType = "text/plain;charset=utf-8";
  } else {
    content = formatReleaseKitJson(payload);
    mimeType = "application/json;charset=utf-8";
  }

  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  setTimeout(() => URL.revokeObjectURL(url), 1000);

  return filename;
}

export async function copyToClipboard(text: string): Promise<boolean> {
  if (typeof navigator !== "undefined" && navigator.clipboard?.writeText) {
    try {
      await navigator.clipboard.writeText(text);
      return true;
    } catch {
      // fall through to legacy textarea fallback
    }
  }
  try {
    const textarea = document.createElement("textarea");
    textarea.value = text;
    textarea.style.position = "fixed";
    textarea.style.opacity = "0";
    document.body.appendChild(textarea);
    textarea.focus();
    textarea.select();
    const ok = document.execCommand("copy");
    document.body.removeChild(textarea);
    return ok;
  } catch {
    return false;
  }
}
