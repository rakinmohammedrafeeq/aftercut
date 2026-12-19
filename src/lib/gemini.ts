import { GoogleGenAI, Type, type Schema } from "@google/genai";
import { z } from "zod";
import { YOUTUBE_TITLE_MAX_LENGTH } from "./constants";
import {
  DirectionsResponseSchema,
  ReleaseKitSchema,
  ShortFormConceptSchema,
  ThumbnailConceptSchema,
  normalizeHashtags,
} from "./schemas";
import {
  buildDirectionsPrompt,
  buildRefinePrompt,
  buildReleaseKitPrompt,
} from "./prompts";
import {
  validateReleaseKitFactuality,
  validateTextContent,
  formatValidationError,
} from "./content-validation";
import type {
  ApiErrorResponse,
  CreativeBrief,
  CreativeDirection,
  RefinementAction,
  ReleaseKit,
  ReleaseKitSectionKey,
} from "./types";

const DEFAULT_MODEL = "gemini-3.5-flash-lite";
const REQUEST_TIMEOUT_MS = 45_000;

export class StudioApiError extends Error {
  public readonly code: ApiErrorResponse["code"];
  public readonly status: number;

  constructor(message: string, code: ApiErrorResponse["code"], status: number) {
    super(message);
    this.name = "StudioApiError";
    this.code = code;
    this.status = status;
  }
}

function getClient(): { ai: GoogleGenAI; model: string } {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey) {
    throw new StudioApiError(
      "GEMINI_API_KEY is not configured on the server. Add it to .env.local or explore Demo Mode.",
      "MISSING_API_KEY",
      503
    );
  }
  const model = process.env.GEMINI_MODEL?.trim() || DEFAULT_MODEL;
  return { ai: new GoogleGenAI({ apiKey }), model };
}

function mapProviderError(err: unknown): StudioApiError {
  if (err instanceof StudioApiError) return err;

  const message = err instanceof Error ? err.message : String(err);
  const lower = message.toLowerCase();

  if (lower.includes("timeout") || lower.includes("aborted")) {
    return new StudioApiError(
      "The AI request timed out. Please try again.",
      "TIMEOUT",
      504
    );
  }

  if (
    lower.includes("api key not valid") ||
    lower.includes("api_key_invalid") ||
    lower.includes("unauthenticated") ||
    lower.includes("401")
  ) {
    return new StudioApiError(
      "The configured Gemini API key was rejected. Check GEMINI_API_KEY on the server.",
      "INVALID_API_KEY",
      401
    );
  }

  if (
    lower.includes("429") ||
    lower.includes("quota") ||
    lower.includes("rate limit") ||
    lower.includes("resource_exhausted")
  ) {
    return new StudioApiError(
      "Gemini rate limit or quota reached. Wait a moment and try again, or switch to Demo Mode.",
      "RATE_LIMITED",
      429
    );
  }

  return new StudioApiError(
    "Unable to reach Gemini right now. Your work is safe — please try again shortly.",
    "UPSTREAM_ERROR",
    502
  );
}

async function generateStructuredJson<T>(params: {
  systemInstruction: string;
  userPrompt: string;
  responseSchema: Schema;
  zodSchema: z.ZodType<T>;
  temperature?: number;
}): Promise<T> {
  const { ai, model } = getClient();

  let timeoutId: ReturnType<typeof setTimeout> | undefined;
  const timeoutPromise = new Promise<never>((_, reject) => {
    timeoutId = setTimeout(() => {
      reject(new StudioApiError("The AI request timed out. Please try again.", "TIMEOUT", 504));
    }, REQUEST_TIMEOUT_MS);
  });

  let rawText: string | undefined;
  try {
    const response = await Promise.race([
      ai.models.generateContent({
        model,
        contents: params.userPrompt,
        config: {
          systemInstruction: params.systemInstruction,
          responseMimeType: "application/json",
          responseSchema: params.responseSchema,
          temperature: params.temperature ?? 0.75,
        },
      }),
      timeoutPromise,
    ]);
    rawText = response.text;
  } catch (err) {
    throw mapProviderError(err);
  } finally {
    if (timeoutId) clearTimeout(timeoutId);
  }

  if (!rawText || !rawText.trim()) {
    throw new StudioApiError(
      "Received an empty response from the model. Please try again.",
      "MALFORMED_RESPONSE",
      502
    );
  }

  let parsedJson: unknown;
  try {
    parsedJson = JSON.parse(rawText);
  } catch {
    throw new StudioApiError(
      "The model returned malformed JSON. Please try generating again.",
      "MALFORMED_RESPONSE",
      502
    );
  }

  const result = params.zodSchema.safeParse(parsedJson);
  if (!result.success) {
    throw new StudioApiError(
      "The model response did not match the expected structure. Please try again.",
      "MALFORMED_RESPONSE",
      502
    );
  }

  return result.data;
}

const DIRECTIONS_SCHEMA: Schema = {
  type: Type.OBJECT,
  properties: {
    directions: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          id: { type: Type.STRING },
          name: { type: Type.STRING },
          strategy: { type: Type.STRING },
          sampleTitle: { type: Type.STRING },
          audienceHook: { type: Type.STRING },
          tone: { type: Type.STRING },
          visualDirection: { type: Type.STRING },
          thumbnailConcept: { type: Type.STRING },
          whyItFits: { type: Type.STRING },
        },
        required: [
          "id",
          "name",
          "strategy",
          "sampleTitle",
          "audienceHook",
          "tone",
          "visualDirection",
          "thumbnailConcept",
          "whyItFits",
        ],
      },
    },
  },
  required: ["directions"],
};

const SHORT_FORM_SCHEMA: Schema = {
  type: Type.OBJECT,
  properties: {
    hook: { type: Type.STRING },
    concept: { type: Type.STRING },
    visualSequence: { type: Type.STRING },
    cta: { type: Type.STRING },
  },
  required: ["hook", "concept", "visualSequence", "cta"],
};

const THUMBNAIL_CONCEPT_SCHEMA: Schema = {
  type: Type.OBJECT,
  properties: {
    subject: { type: Type.STRING },
    composition: { type: Type.STRING },
    lighting: { type: Type.STRING },
    palette: { type: Type.STRING },
    textOverlay: { type: Type.STRING },
  },
  required: ["subject", "composition", "lighting", "palette", "textOverlay"],
};

const RELEASE_KIT_SCHEMA: Schema = {
  type: Type.OBJECT,
  properties: {
    youtubeTitles: { type: Type.ARRAY, items: { type: Type.STRING } },
    youtubeDescription: { type: Type.STRING },
    hashtags: { type: Type.ARRAY, items: { type: Type.STRING } },
    instagramCaption: { type: Type.STRING },
    shortFormConcept: SHORT_FORM_SCHEMA,
    thumbnailConcept: THUMBNAIL_CONCEPT_SCHEMA,
    thumbnailPrompt: { type: Type.STRING },
    pinnedComment: { type: Type.STRING },
  },
  required: [
    "youtubeTitles",
    "youtubeDescription",
    "hashtags",
    "instagramCaption",
    "shortFormConcept",
    "thumbnailConcept",
    "thumbnailPrompt",
    "pinnedComment",
  ],
};

function sanitizeTitles(titles: string[]): string[] {
  return titles.slice(0, 5).map((t) => t.trim().slice(0, YOUTUBE_TITLE_MAX_LENGTH));
}

export async function generateDirections(brief: CreativeBrief): Promise<CreativeDirection[]> {
  const { systemInstruction, userPrompt } = buildDirectionsPrompt(brief);
  const data = await generateStructuredJson({
    systemInstruction,
    userPrompt,
    responseSchema: DIRECTIONS_SCHEMA,
    zodSchema: DirectionsResponseSchema,
    temperature: 0.85,
  });

  // Ensure unique IDs and safe title length
  return data.directions.map((dir, index) => ({
    ...dir,
    id: `dir-${index + 1}`,
    sampleTitle: dir.sampleTitle.trim().slice(0, YOUTUBE_TITLE_MAX_LENGTH),
  }));
}

export async function generateReleaseKit(
  brief: CreativeBrief,
  direction: CreativeDirection
): Promise<ReleaseKit> {
  const { systemInstruction, userPrompt } = buildReleaseKitPrompt(brief, direction);
  
  // Try generation with validation, allow one retry if unsupported claims detected
  for (let attempt = 0; attempt < 2; attempt++) {
    const kit = await generateStructuredJson({
      systemInstruction,
      userPrompt,
      responseSchema: RELEASE_KIT_SCHEMA,
      zodSchema: ReleaseKitSchema,
      temperature: 0.72,
    });

    const normalized = {
      ...kit,
      youtubeTitles: sanitizeTitles(kit.youtubeTitles),
      hashtags: normalizeHashtags(kit.hashtags),
      thumbnailConcept: {
        ...kit.thumbnailConcept,
        textOverlay: kit.thumbnailConcept.textOverlay ?? "",
      },
    };

    // Validate for unsupported factual claims
    const warnings = validateReleaseKitFactuality(normalized, brief);
    
    // If no warnings, return the valid content
    if (warnings.length === 0) {
      return normalized;
    }
    
    // If this is the last attempt, reject with error
    if (attempt === 1) {
      console.error("[AfterCut] Generated content failed validation after retry:", warnings);
      throw new StudioApiError(
        "Generated content contains unsupported claims. Please try again.",
        "VALIDATION_ERROR",
        422
      );
    }
    
    // Retry once if warnings detected
    console.log("[AfterCut] Retrying generation due to validation warnings");
  }

  // Should not reach here, but TypeScript needs it
  throw new StudioApiError(
    "Unable to generate valid content. Please try again.",
    "VALIDATION_ERROR",
    500
  );
}

export async function refineReleaseKitSection(params: {
  brief: CreativeBrief;
  direction: CreativeDirection;
  section: ReleaseKitSectionKey;
  action: RefinementAction;
  customInstruction?: string;
  currentValue: unknown;
}): Promise<ReleaseKit[ReleaseKitSectionKey]> {
  const { systemInstruction, userPrompt } = buildRefinePrompt(params);
  const { section } = params;

  switch (section) {
    case "youtubeTitles": {
      const schema: Schema = {
        type: Type.OBJECT,
        properties: { youtubeTitles: { type: Type.ARRAY, items: { type: Type.STRING } } },
        required: ["youtubeTitles"],
      };
      const zodSchema = ReleaseKitSchema.pick({ youtubeTitles: true });
      const data = await generateStructuredJson({
        systemInstruction,
        userPrompt,
        responseSchema: schema,
        zodSchema,
        temperature: 0.78,
      });
      return sanitizeTitles(data.youtubeTitles);
    }

    case "hashtags": {
      const schema: Schema = {
        type: Type.OBJECT,
        properties: { hashtags: { type: Type.ARRAY, items: { type: Type.STRING } } },
        required: ["hashtags"],
      };
      const zodSchema = ReleaseKitSchema.pick({ hashtags: true });
      const data = await generateStructuredJson({
        systemInstruction,
        userPrompt,
        responseSchema: schema,
        zodSchema,
        temperature: 0.65,
      });
      return normalizeHashtags(data.hashtags);
    }

    case "shortFormConcept": {
      const schema: Schema = {
        type: Type.OBJECT,
        properties: { shortFormConcept: SHORT_FORM_SCHEMA },
        required: ["shortFormConcept"],
      };
      const zodSchema = ReleaseKitSchema.pick({ shortFormConcept: true });
      const data = await generateStructuredJson({
        systemInstruction,
        userPrompt,
        responseSchema: schema,
        zodSchema: zodSchema.refine(
          (v) => ShortFormConceptSchema.safeParse(v.shortFormConcept).success
        ),
        temperature: 0.76,
      });
      return data.shortFormConcept;
    }

    case "thumbnailConcept": {
      const schema: Schema = {
        type: Type.OBJECT,
        properties: { thumbnailConcept: THUMBNAIL_CONCEPT_SCHEMA },
        required: ["thumbnailConcept"],
      };
      const zodSchema = ReleaseKitSchema.pick({ thumbnailConcept: true });
      const data = await generateStructuredJson({
        systemInstruction,
        userPrompt,
        responseSchema: schema,
        zodSchema: zodSchema.refine(
          (v) => ThumbnailConceptSchema.safeParse(v.thumbnailConcept).success
        ),
        temperature: 0.76,
      });
      return {
        ...data.thumbnailConcept,
        textOverlay: data.thumbnailConcept.textOverlay ?? "",
      };
    }

    case "youtubeDescription":
    case "instagramCaption":
    case "thumbnailPrompt":
    case "pinnedComment": {
      const schema: Schema = {
        type: Type.OBJECT,
        properties: { value: { type: Type.STRING } },
        required: ["value"],
      };
      const zodSchema = z.object({ value: ReleaseKitSchema.shape[section] });
      const data = await generateStructuredJson({
        systemInstruction,
        userPrompt,
        responseSchema: schema,
        zodSchema,
        temperature: 0.74,
      });
      
      // Validate text content for unsupported claims
      const textValue = data.value;
      if (section === "youtubeDescription" || section === "instagramCaption") {
        const warnings = validateTextContent(textValue, section, params.brief);
        if (warnings.length > 0) {
          console.error(`[AfterCut] Refined ${section} failed validation:`, warnings);
          throw new StudioApiError(
            "Refined content contains unsupported claims. Please try again.",
            "VALIDATION_ERROR",
            422
          );
        }
      }
      
      return textValue;
    }
  }

  // unreachable
  throw new StudioApiError("Unsupported section.", "VALIDATION_ERROR", 400);
}

export function isGeminiConfigured(): boolean {
  return Boolean(process.env.GEMINI_API_KEY?.trim());
}

export function getActiveModelName(): string {
  return process.env.GEMINI_MODEL?.trim() || DEFAULT_MODEL;
}
