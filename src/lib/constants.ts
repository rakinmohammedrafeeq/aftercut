import type { CreativeBrief, CreativeDirection } from "./types";

export const DEFAULT_BRIEF: CreativeBrief = {
  contentType: "film",
  title: "",
  concept: "",
  genre: "",
  mood: "",
  audience: "",
  language: "English",
  creator: "",
  releaseDate: "",
  instructions: "",
};

export const FILM_GENRES = [
  "Science fiction thriller",
  "Psychological drama",
  "Mystery",
  "Noir",
  "Coming-of-age",
  "Horror",
  "Experimental short",
  "Documentary",
  "Cyberpunk",
  "Romantic drama",
];

export const MUSIC_GENRES = [
  "Indie pop",
  "Alt-R&B",
  "Dream pop",
  "Electronic",
  "Lo-fi hip hop",
  "Post-rock",
  "Indie folk",
  "Synthwave",
  "Ambient",
  "Alternative hip hop",
];

export const FILM_MOODS = [
  "Dark, mysterious and cinematic",
  "Intimate and quiet",
  "Tense and atmospheric",
  "Melancholic and poetic",
  "Surreal and hypnotic",
  "Raw and grounded",
  "Hopeful and nostalgic",
];

export const MUSIC_MOODS = [
  "Nostalgic and emotional",
  "Late-night and reflective",
  "Warm and bittersweet",
  "Restless and urgent",
  "Dreamy and ethereal",
  "Minimal and raw",
  "Euphoric and widescreen",
];

export const LANGUAGES = [
  "English",
  "Hindi",
  "Tamil",
  "Malayalam",
  "Kannada",
  "Telugu",
  "Bengali",
  "Spanish",
  "French",
  "Japanese",
  "Korean",
];

export const YOUTUBE_TITLE_MIN_LENGTH = 3;
export const YOUTUBE_TITLE_MAX_LENGTH = 100;

export interface TitleValidationResult {
  valid: boolean;
  error?: string;
}

export function validateYouTubeTitle(title: unknown): TitleValidationResult {
  if (typeof title !== "string") {
    return { valid: false, error: "Title must be text." };
  }
  const trimmed = title.trim();
  if (trimmed.length === 0) {
    return { valid: false, error: "Title cannot be empty or whitespace only." };
  }
  if (trimmed.length < YOUTUBE_TITLE_MIN_LENGTH) {
    return {
      valid: false,
      error: `Title must be at least ${YOUTUBE_TITLE_MIN_LENGTH} characters after trimming.`,
    };
  }
  if (title.length > YOUTUBE_TITLE_MAX_LENGTH) {
    return {
      valid: false,
      error: `Title exceeds the ${YOUTUBE_TITLE_MAX_LENGTH}-character YouTube limit (${title.length}/${YOUTUBE_TITLE_MAX_LENGTH}).`,
    };
  }
  return { valid: true };
}

export function validateReleaseKitTitles(
  titles: unknown,
  selectedTitleIndex: number
): { valid: boolean; firstError: string | null; errorsByIndex: Record<number, string> } {
  const errorsByIndex: Record<number, string> = {};
  if (!Array.isArray(titles) || titles.length === 0) {
    return {
      valid: false,
      firstError: "Release kit must include at least one valid YouTube title.",
      errorsByIndex,
    };
  }

  let firstError: string | null = null;
  titles.forEach((title, index) => {
    const res = validateYouTubeTitle(title);
    if (!res.valid && res.error) {
      errorsByIndex[index] = res.error;
      if (!firstError) {
        firstError = `Title #${index + 1}: ${res.error}`;
      }
    }
  });

  if (selectedTitleIndex < 0 || selectedTitleIndex >= titles.length) {
    const msg = "Selected YouTube title is missing.";
    if (!firstError) firstError = msg;
    return { valid: false, firstError, errorsByIndex };
  }

  return { valid: firstError === null, firstError, errorsByIndex };
}

export const STORAGE_KEY = "aftercut:draft:v1";
export const PROJECTS_STORAGE_KEY = "aftercut:projects:v1";

export function computeBriefFingerprint(brief: CreativeBrief): string {
  return JSON.stringify({
    contentType: brief.contentType,
    title: brief.title.trim(),
    concept: brief.concept.trim(),
    genre: brief.genre.trim(),
    mood: brief.mood.trim(),
    audience: brief.audience.trim(),
    language: brief.language.trim(),
    creator: brief.creator.trim(),
    releaseDate: brief.releaseDate.trim(),
    instructions: brief.instructions.trim(),
  });
}

export function computeDirectionFingerprint(direction: CreativeDirection): string {
  return JSON.stringify({
    name: direction.name,
    strategy: direction.strategy,
    sampleTitle: direction.sampleTitle,
    audienceHook: direction.audienceHook,
    tone: direction.tone,
    visualDirection: direction.visualDirection,
    thumbnailConcept: direction.thumbnailConcept,
    whyItFits: direction.whyItFits,
  });
}

export function slugifyFilename(title: string): string {
  const slug = title
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 48);
  return slug || "aftercut-release";
}
