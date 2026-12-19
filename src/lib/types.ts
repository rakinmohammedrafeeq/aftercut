export type ContentType = "film" | "music";

export type WorkspaceStage = "brief" | "directions" | "kit";

export interface CreativeBrief {
  contentType: ContentType;
  title: string;
  concept: string;
  genre: string;
  mood: string;
  audience: string;
  language: string;
  creator: string;
  releaseDate: string;
  instructions: string;
}

export interface CreativeDirection {
  id: string;
  name: string;
  strategy: string;
  sampleTitle: string;
  audienceHook: string;
  tone: string;
  visualDirection: string;
  thumbnailConcept: string;
  whyItFits: string;
}

export interface ShortFormConcept {
  hook: string;
  concept: string;
  visualSequence: string;
  cta: string;
}

export interface ThumbnailConcept {
  subject: string;
  composition: string;
  lighting: string;
  palette: string;
  textOverlay: string;
}

export interface ReleaseKit {
  youtubeTitles: string[];
  youtubeDescription: string;
  hashtags: string[];
  instagramCaption: string;
  shortFormConcept: ShortFormConcept;
  thumbnailConcept: ThumbnailConcept;
  thumbnailPrompt: string;
  pinnedComment: string;
}

export type ReleaseKitSectionKey =
  | "youtubeTitles"
  | "youtubeDescription"
  | "hashtags"
  | "instagramCaption"
  | "shortFormConcept"
  | "thumbnailConcept"
  | "thumbnailPrompt"
  | "pinnedComment";

export type RefinementAction =
  | "regenerate"
  | "shorter"
  | "engaging"
  | "cinematic"
  | "custom";

export interface ProjectDraft {
  id: string;
  name: string;
  updatedAt: string;
  stage: WorkspaceStage;
  isDemo: boolean;
  demoKey?: "frequency-404" | "midnight-letters";
  brief: CreativeBrief;
  briefFingerprint: string;
  directions: CreativeDirection[];
  directionsBriefFingerprint: string | null;
  selectedDirectionId: string | null;
  releaseKit: ReleaseKit | null;
  kitBriefFingerprint: string | null;
  kitDirectionId: string | null;
  kitDirectionFingerprint: string | null; // Snapshot fingerprint of the direction content used
  kitDirectionSnapshot?: CreativeDirection | null; // Original direction used to generate the kit
  selectedTitleIndex: number;
  sectionHistory: Partial<Record<ReleaseKitSectionKey, ReleaseKit[ReleaseKitSectionKey]>>;
}

export type GeminiConnectionState =
  | "checking"
  | "configured"
  | "connected"
  | "unavailable"
  | "quota_reached"
  | "config_required";

export interface ApiErrorResponse {
  error: string;
  code:
    | "VALIDATION_ERROR"
    | "MISSING_API_KEY"
    | "INVALID_API_KEY"
    | "MODEL_UNAVAILABLE"
    | "PROVIDER_UNAVAILABLE"
    | "RATE_LIMITED"
    | "TIMEOUT"
    | "UPSTREAM_ERROR"
    | "MALFORMED_RESPONSE";
}
