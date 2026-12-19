import { computeBriefFingerprint, DEFAULT_BRIEF, STORAGE_KEY } from "./constants";
import type { ProjectDraft } from "./types";

export function createEmptyDraft(name = "Untitled Release"): ProjectDraft {
  const now = new Date().toISOString();
  const id =
    typeof crypto !== "undefined" && typeof crypto.randomUUID === "function"
      ? crypto.randomUUID()
      : `proj-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;

  return {
    id,
    name,
    updatedAt: now,
    stage: "brief",
    isDemo: false,
    brief: { ...DEFAULT_BRIEF },
    briefFingerprint: computeBriefFingerprint(DEFAULT_BRIEF),
    directions: [],
    directionsBriefFingerprint: null,
    selectedDirectionId: null,
    releaseKit: null,
    kitBriefFingerprint: null,
    kitDirectionId: null,
    kitDirectionFingerprint: null,
    kitDirectionSnapshot: null,
    selectedTitleIndex: 0,
    sectionHistory: {},
  };
}

function isValidDraftShape(value: unknown): value is ProjectDraft {
  if (!value || typeof value !== "object") return false;
  const candidate = value as Record<string, unknown>;
  if (typeof candidate.id !== "string" || typeof candidate.stage !== "string") return false;
  if (!candidate.brief || typeof candidate.brief !== "object") return false;
  const brief = candidate.brief as Record<string, unknown>;
  if (brief.contentType !== "film" && brief.contentType !== "music") return false;
  if (typeof brief.title !== "string" || typeof brief.concept !== "string") return false;
  if (!Array.isArray(candidate.directions)) return false;
  return true;
}

export function loadDraftFromStorage(): ProjectDraft | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const parsed: unknown = JSON.parse(raw);
    if (!isValidDraftShape(parsed)) {
      window.localStorage.removeItem(STORAGE_KEY);
      return null;
    }
    // Handle legacy drafts without kitDirectionFingerprint or kitDirectionSnapshot
    const draft = parsed as ProjectDraft;
    if (draft.kitDirectionFingerprint === undefined) {
      draft.kitDirectionFingerprint = null;
    }
    if (draft.kitDirectionSnapshot === undefined) {
      draft.kitDirectionSnapshot =
        draft.kitDirectionId
          ? draft.directions.find((d) => d.id === draft.kitDirectionId) ?? null
          : null;
    }
    return draft;
  } catch {
    try {
      window.localStorage.removeItem(STORAGE_KEY);
    } catch {
      // ignore storage errors
    }
    return null;
  }
}

export function saveDraftToStorage(draft: ProjectDraft): boolean {
  if (typeof window === "undefined") return false;
  try {
    // Ensure we never accidentally store anything sensitive
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(draft));
    return true;
  } catch {
    return false;
  }
}

export function clearDraftStorage(): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.removeItem(STORAGE_KEY);
  } catch {
    // ignore storage errors
  }
}
