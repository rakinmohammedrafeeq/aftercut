import { z } from "zod";
import { YOUTUBE_TITLE_MAX_LENGTH } from "./constants";

export const ContentTypeSchema = z.enum(["film", "music"]);

export const CreativeBriefSchema = z.object({
  contentType: ContentTypeSchema,
  title: z
    .string()
    .trim()
    .min(2, "Your title needs at least 2 characters. Even a working title helps shape the angle.")
    .max(120, "Title must be 120 characters or fewer."),
  concept: z
    .string()
    .trim()
    .min(15, "Your concept needs at least 15 characters. Try adding more context about your story or sound.")
    .max(2000, "Concept must be 2,000 characters or fewer."),
  genre: z.string().trim().max(80).default(""),
  mood: z.string().trim().max(120).default(""),
  audience: z.string().trim().max(160).default(""),
  language: z.string().trim().min(1).max(60).default("English"),
  creator: z.string().trim().max(120).default(""),
  releaseDate: z.string().trim().max(60).default(""),
  instructions: z.string().trim().max(600).default(""),
});

export const CreativeDirectionSchema = z.object({
  id: z.string().trim().min(1).max(64),
  name: z.string().trim().min(2).max(100),
  strategy: z.string().trim().min(10).max(600),
  sampleTitle: z.string().trim().min(4).max(YOUTUBE_TITLE_MAX_LENGTH),
  audienceHook: z.string().trim().min(6).max(300),
  tone: z.string().trim().min(2).max(120),
  visualDirection: z.string().trim().min(6).max(400),
  thumbnailConcept: z.string().trim().min(6).max(400),
  whyItFits: z.string().trim().min(10).max(400),
});

export const DirectionsResponseSchema = z.object({
  directions: z.array(CreativeDirectionSchema).length(3),
});

export const ShortFormConceptSchema = z.object({
  hook: z.string().trim().min(4).max(300),
  concept: z.string().trim().min(10).max(700),
  visualSequence: z.string().trim().min(10).max(900),
  cta: z.string().trim().min(4).max(250),
});

export const ThumbnailConceptSchema = z.object({
  subject: z.string().trim().min(4).max(400),
  composition: z.string().trim().min(4).max(400),
  lighting: z.string().trim().min(4).max(300),
  palette: z.string().trim().min(4).max(250),
  textOverlay: z.string().trim().max(120).default(""),
});

export const ReleaseKitSchema = z.object({
  youtubeTitles: z
    .array(z.string().trim().min(3).max(YOUTUBE_TITLE_MAX_LENGTH))
    .min(5)
    .max(5),
  youtubeDescription: z.string().trim().min(20).max(3000),
  hashtags: z
    .array(z.string().trim().min(2).max(50))
    .min(6)
    .max(15),
  instagramCaption: z.string().trim().min(10).max(1800),
  shortFormConcept: ShortFormConceptSchema,
  thumbnailConcept: ThumbnailConceptSchema,
  thumbnailPrompt: z.string().trim().min(15).max(1600),
  pinnedComment: z.string().trim().min(6).max(600),
});

export const SectionKeySchema = z.enum([
  "youtubeTitles",
  "youtubeDescription",
  "hashtags",
  "instagramCaption",
  "shortFormConcept",
  "thumbnailConcept",
  "thumbnailPrompt",
  "pinnedComment",
]);

export const RefinementActionSchema = z.enum([
  "regenerate",
  "shorter",
  "engaging",
  "cinematic",
  "custom",
]);

export const DirectionsRequestSchema = z.object({
  brief: CreativeBriefSchema,
});

export const ReleaseKitRequestSchema = z.object({
  brief: CreativeBriefSchema,
  direction: CreativeDirectionSchema,
});

export const RefineRequestSchema = z.object({
  brief: CreativeBriefSchema,
  direction: CreativeDirectionSchema,
  section: SectionKeySchema,
  action: RefinementActionSchema,
  customInstruction: z.string().trim().max(400).optional(),
  currentValue: z.unknown(),
});

/** Normalizes and deduplicates hashtags so every item starts with `#` without spaces. */
export function normalizeHashtags(tags: string[]): string[] {
  const seen = new Set<string>();
  const result: string[] = [];
  for (const raw of tags) {
    const cleaned = raw.trim().replace(/^#+/, "").replace(/\s+/g, "");
    if (!cleaned) continue;
    const tag = `#${cleaned}`;
    const key = tag.toLowerCase();
    if (!seen.has(key)) {
      seen.add(key);
      result.push(tag);
    }
  }
  return result;
}
