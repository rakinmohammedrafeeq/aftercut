"use client";

import React, { useEffect, useRef, useState } from "react";
import { BriefStage } from "./BriefStage";
import { ConfirmModal } from "./ConfirmModal";
import { DirectionsStage } from "./DirectionsStage";
import { ReleaseKitStage } from "./ReleaseKitStage";
import { StudioHeader } from "./StudioHeader";
import { computeBriefFingerprint, computeDirectionFingerprint } from "@/lib/constants";
import type { DemoProject } from "@/lib/demo-data";
import { CreativeBriefSchema } from "@/lib/schemas";
import {
  clearDraftStorage,
  createEmptyDraft,
  loadDraftFromStorage,
  saveDraftToStorage,
} from "@/lib/storage";
import type {
  ApiErrorResponse,
  CreativeBrief,
  CreativeDirection,
  GeminiConnectionState,
  ProjectDraft,
  RefinementAction,
  ReleaseKit,
  ReleaseKitSectionKey,
  WorkspaceStage,
} from "@/lib/types";

function mapErrorCodeToConnectionState(code?: ApiErrorResponse["code"]): GeminiConnectionState {
  if (code === "RATE_LIMITED") return "quota_reached";
  if (code === "MISSING_API_KEY" || code === "INVALID_API_KEY" || code === "MODEL_UNAVAILABLE") {
    return "config_required";
  }
  return "unavailable";
}

interface PendingConfirm {
  title: string;
  description: string;
  confirmLabel: string;
  destructive?: boolean;
  action: () => void;
}

export function AfterCutStudio() {
  const [draft, setDraft] = useState<ProjectDraft>(() => createEmptyDraft());
  const [hydrated, setHydrated] = useState(false);
  const [geminiState, setGeminiState] = useState<GeminiConnectionState>("checking");

  const [briefErrors, setBriefErrors] = useState<
    Partial<Record<keyof CreativeBrief, string>>
  >({});
  const [apiError, setApiError] = useState<string | null>(null);

  const [isGeneratingDirections, setIsGeneratingDirections] = useState(false);
  const [isGeneratingKit, setIsGeneratingKit] = useState(false);
  const [refiningSections, setRefiningSections] = useState<
    Partial<Record<ReleaseKitSectionKey, boolean>>
  >({});
  const [sectionErrors, setSectionErrors] = useState<
    Partial<Record<ReleaseKitSectionKey, string>>
  >({});
  const [confirmState, setConfirmState] = useState<PendingConfirm | null>(null);

  const exportBarRef = useRef<HTMLDivElement | null>(null);
  const inflightRef = useRef(false);

  // Hydrate saved draft from localStorage once on mount
  useEffect(() => {
    const saved = loadDraftFromStorage();
    if (saved) {
      setDraft(saved);
    }
    setHydrated(true);
  }, []);

  // Save draft to localStorage whenever it changes after hydration
  useEffect(() => {
    if (!hydrated) return;
    saveDraftToStorage(draft);
  }, [draft, hydrated]);

  // Check server Gemini configuration status (never exposes key or burns quota)
  useEffect(() => {
    let active = true;
    fetch("/api/status")
      .then((res) => res.json())
      .then((data: { geminiConfigured?: boolean }) => {
        if (!active) return;
        setGeminiState(data.geminiConfigured ? "configured" : "config_required");
      })
      .catch(() => {
        if (active) setGeminiState("unavailable");
      });
    return () => {
      active = false;
    };
  }, []);

  const currentFingerprint = computeBriefFingerprint(draft.brief);
  const directionsOutdated =
    draft.directions.length > 0 &&
    draft.directionsBriefFingerprint !== null &&
    draft.directionsBriefFingerprint !== currentFingerprint;

  const selectedDirection: CreativeDirection | null =
    draft.directions.find((d) => d.id === draft.selectedDirectionId) ?? null;

  const kitBriefOutdated =
    Boolean(draft.releaseKit) &&
    draft.kitBriefFingerprint !== null &&
    draft.kitBriefFingerprint !== currentFingerprint;

  // Preserve the original direction snapshot used to generate the release kit
  const kitOriginalDirection: CreativeDirection | null = draft.releaseKit
    ? draft.kitDirectionSnapshot ??
      draft.directions.find((d) => d.id === draft.kitDirectionId) ??
      selectedDirection
    : null;

  // Check if the direction content has changed (not just ID)
  const currentDirectionFp = selectedDirection ? computeDirectionFingerprint(selectedDirection) : null;
  const kitDirectionOutdated =
    Boolean(draft.releaseKit) &&
    draft.kitDirectionFingerprint !== null &&
    currentDirectionFp !== null &&
    draft.kitDirectionFingerprint !== currentDirectionFp;

  // Also detect if direction was switched (by ID)
  const kitDirectionSwitched =
    Boolean(draft.releaseKit) &&
    draft.kitDirectionId !== null &&
    draft.selectedDirectionId !== null &&
    draft.kitDirectionId !== draft.selectedDirectionId;

  const kitOutdated = Boolean(draft.releaseKit) && (kitBriefOutdated || kitDirectionOutdated || kitDirectionSwitched);

  const hasMeaningfulWork =
    Boolean(draft.brief.title.trim()) ||
    Boolean(draft.brief.concept.trim()) ||
    draft.directions.length > 0 ||
    Boolean(draft.releaseKit);

  function validateBrief(): CreativeBrief | null {
    const result = CreativeBriefSchema.safeParse(draft.brief);
    if (result.success) {
      setBriefErrors({});
      return result.data;
    }
    const nextErrors: Partial<Record<keyof CreativeBrief, string>> = {};
    for (const issue of result.error.issues) {
      const key = issue.path[0] as keyof CreativeBrief | undefined;
      if (key && !nextErrors[key]) {
        nextErrors[key] = issue.message;
      }
    }
    setBriefErrors(nextErrors);
    return null;
  }

  function handleBriefChange(nextBrief: CreativeBrief) {
    setDraft((prev) => ({
      ...prev,
      brief: nextBrief,
      briefFingerprint: computeBriefFingerprint(nextBrief),
      name:
        prev.name === "Untitled Release" || prev.name === prev.brief.title
          ? nextBrief.title.trim() || "Untitled Release"
          : prev.name,
      updatedAt: new Date().toISOString(),
    }));
    if (briefErrors.title || briefErrors.concept) {
      setBriefErrors({});
    }
  }

  function handleLoadExampleBrief(demo: DemoProject) {
    const apply = () => {
      setBriefErrors({});
      setApiError(null);
      setSectionErrors({});
      setDraft({
        ...createEmptyDraft(demo.label),
        brief: { ...demo.brief },
        briefFingerprint: computeBriefFingerprint(demo.brief),
        isDemo: false,
      });
    };

    if (hasMeaningfulWork && !draft.isDemo) {
      setConfirmState({
        title: `Load "${demo.label}" brief?`,
        description:
          "This will replace your current brief and clear any previously generated directions or release kit.",
        confirmLabel: "Load brief",
        action: apply,
      });
      return;
    }
    apply();
  }

  function handleOpenSampleMode(demo: DemoProject) {
    const apply = () => {
      const fp = computeBriefFingerprint(demo.brief);
      const defaultDirection = demo.directions.find(d => d.id === demo.defaultDirectionId);
      const directionFp = defaultDirection ? computeDirectionFingerprint(defaultDirection) : null;
      setBriefErrors({});
      setApiError(null);
      setSectionErrors({});
      setDraft({
        ...createEmptyDraft(demo.label),
        stage: "directions",
        isDemo: true,
        demoKey: demo.key,
        brief: { ...demo.brief },
        briefFingerprint: fp,
        directions: demo.directions.map((d) => ({ ...d })),
        directionsBriefFingerprint: fp,
        selectedDirectionId: demo.defaultDirectionId,
        releaseKit: structuredClone(demo.releaseKit),
        kitBriefFingerprint: fp,
        kitDirectionId: demo.defaultDirectionId,
        kitDirectionFingerprint: directionFp,
        kitDirectionSnapshot: defaultDirection ? { ...defaultDirection } : null,
        selectedTitleIndex: 0,
        sectionHistory: {},
      });
    };

    if (hasMeaningfulWork && !draft.isDemo) {
      setConfirmState({
        title: `Open "${demo.label}" sample kit?`,
        description:
          "Sample mode replaces your active workspace with curated example data so you can explore every stage, preview, and export.",
        confirmLabel: "Open sample mode",
        action: apply,
      });
      return;
    }
    apply();
  }

  async function requestDirections(briefToUse: CreativeBrief) {
    if (inflightRef.current) return;
    inflightRef.current = true;
    setIsGeneratingDirections(true);
    setApiError(null);

    try {
      const response = await fetch("/api/directions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ brief: briefToUse }),
      });

      const data = (await response.json()) as {
        directions?: CreativeDirection[];
        error?: string;
        code?: ApiErrorResponse["code"];
      };

      if (!response.ok || !Array.isArray(data.directions) || data.directions.length !== 3) {
        if (data.code && data.code !== "VALIDATION_ERROR") {
          setGeminiState(mapErrorCodeToConnectionState(data.code));
        }
        setApiError(data.error || "Unable to generate creative directions right now.");
        return;
      }

      setGeminiState("connected");
      const fp = computeBriefFingerprint(briefToUse);
      setDraft((prev) => ({
        ...prev,
        stage: "directions",
        isDemo: false,
        demoKey: undefined,
        name: briefToUse.title.trim() || prev.name,
        brief: briefToUse,
        briefFingerprint: fp,
        directions: data.directions!,
        directionsBriefFingerprint: fp,
        selectedDirectionId: data.directions![0]?.id ?? null,
        updatedAt: new Date().toISOString(),
      }));
    } catch {
      setGeminiState("unavailable");
      setApiError("Network error while reaching the studio API. Your draft is safe — please retry.");
    } finally {
      inflightRef.current = false;
      setIsGeneratingDirections(false);
    }
  }

  function handleSubmitBrief() {
    const validBrief = validateBrief();
    if (!validBrief) return;
    void requestDirections(validBrief);
  }

  function handleRegenerateDirections() {
    const validBrief = validateBrief();
    if (!validBrief) {
      setDraft((prev) => ({ ...prev, stage: "brief" }));
      return;
    }
    void requestDirections(validBrief);
  }

  async function requestReleaseKit() {
    if (inflightRef.current) return;
    const validBrief = validateBrief();
    if (!validBrief) {
      setDraft((prev) => ({ ...prev, stage: "brief" }));
      return;
    }
    if (!selectedDirection) return;

    inflightRef.current = true;
    setIsGeneratingKit(true);
    setApiError(null);
    setSectionErrors({});

    try {
      const response = await fetch("/api/release-kit", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          brief: validBrief,
          direction: selectedDirection,
        }),
      });

      const data = (await response.json()) as {
        releaseKit?: ReleaseKit;
        error?: string;
        code?: ApiErrorResponse["code"];
      };

      if (!response.ok || !data.releaseKit) {
        if (data.code && data.code !== "VALIDATION_ERROR") {
          setGeminiState(mapErrorCodeToConnectionState(data.code));
        }
        setApiError(data.error || "Unable to generate the release kit right now.");
        return;
      }

      setGeminiState("connected");
      const fp = computeBriefFingerprint(validBrief);
      const directionFp = computeDirectionFingerprint(selectedDirection);
      setDraft((prev) => ({
        ...prev,
        stage: "kit",
        isDemo: false,
        demoKey: undefined,
        releaseKit: data.releaseKit!,
        kitBriefFingerprint: fp,
        kitDirectionId: selectedDirection.id,
        kitDirectionFingerprint: directionFp,
        kitDirectionSnapshot: { ...selectedDirection },
        selectedTitleIndex: 0,
        sectionHistory: {},
        updatedAt: new Date().toISOString(),
      }));
    } catch {
      setGeminiState("unavailable");
      setApiError("Network error while building your release kit. Your work is safe.");
    } finally {
      inflightRef.current = false;
      setIsGeneratingKit(false);
    }
  }

  function handleProceedToKit() {
    // If we're in sample mode and the kit already matches the current demo brief & direction, open it directly
    if (
      draft.isDemo &&
      draft.releaseKit &&
      draft.kitDirectionId === draft.selectedDirectionId &&
      !directionsOutdated
    ) {
      setDraft((prev) => ({ ...prev, stage: "kit" }));
      return;
    }

    if (draft.releaseKit && !kitOutdated) {
      setDraft((prev) => ({ ...prev, stage: "kit" }));
      return;
    }

    if (draft.releaseKit && kitOutdated) {
      setConfirmState({
        title: "Rebuild release kit?",
        description:
          "Generating a fresh release kit for this direction will replace your current release kit sections and manual edits.",
        confirmLabel: "Rebuild kit",
        action: () => void requestReleaseKit(),
      });
      return;
    }

    void requestReleaseKit();
  }

  function handleRebuildKit() {
    setConfirmState({
      title: "Rebuild entire release kit?",
      description:
        "This calls Gemini to regenerate all 8 sections and replaces any manual edits you made.",
      confirmLabel: "Rebuild kit",
      destructive: true,
      action: () => void requestReleaseKit(),
    });
  }

  function handleUpdateSection<K extends ReleaseKitSectionKey>(
    key: K,
    value: ReleaseKit[K],
    recordHistory = false
  ) {
    setDraft((prev) => {
      if (!prev.releaseKit) return prev;
      return {
        ...prev,
        releaseKit: {
          ...prev.releaseKit,
          [key]: value,
        },
        sectionHistory: recordHistory
          ? { ...prev.sectionHistory, [key]: prev.releaseKit[key] }
          : prev.sectionHistory,
        updatedAt: new Date().toISOString(),
      };
    });
  }

  function handleUndoSection(key: ReleaseKitSectionKey) {
    setDraft((prev) => {
      const previous = prev.sectionHistory[key];
      if (!prev.releaseKit || previous === undefined) return prev;
      const nextHistory = { ...prev.sectionHistory };
      delete nextHistory[key];
      return {
        ...prev,
        releaseKit: {
          ...prev.releaseKit,
          [key]: previous,
        },
        sectionHistory: nextHistory,
        updatedAt: new Date().toISOString(),
      };
    });
  }

  async function handleRefineSection(
    key: ReleaseKitSectionKey,
    action: RefinementAction,
    customInstruction?: string
  ) {
    if (!draft.releaseKit || !selectedDirection || refiningSections[key]) return;

    const currentValue = draft.releaseKit[key];
    setRefiningSections((prev) => ({ ...prev, [key]: true }));
    setSectionErrors((prev) => {
      const next = { ...prev };
      delete next[key];
      return next;
    });

    try {
      const response = await fetch("/api/refine", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          brief: draft.brief,
          direction: selectedDirection,
          section: key,
          action,
          customInstruction,
          currentValue,
        }),
      });

      const data = (await response.json()) as {
        value?: ReleaseKit[ReleaseKitSectionKey];
        error?: string;
        code?: ApiErrorResponse["code"];
      };

      if (!response.ok || data.value === undefined) {
        if (data.code && data.code !== "VALIDATION_ERROR") {
          setGeminiState(mapErrorCodeToConnectionState(data.code));
        }
        setSectionErrors((prev) => ({
          ...prev,
          [key]: data.error || "Refinement request failed.",
        }));
        return;
      }

      setGeminiState("connected");
      setDraft((prev) => {
        if (!prev.releaseKit) return prev;
        return {
          ...prev,
          isDemo: false,
          releaseKit: {
            ...prev.releaseKit,
            [key]: data.value as never,
          },
          sectionHistory: {
            ...prev.sectionHistory,
            [key]: prev.releaseKit[key],
          },
          updatedAt: new Date().toISOString(),
        };
      });
    } catch {
      setGeminiState("unavailable");
      setSectionErrors((prev) => ({
        ...prev,
        [key]: "Network error while refining this section.",
      }));
    } finally {
      setRefiningSections((prev) => ({ ...prev, [key]: false }));
    }
  }

  function handleStageChange(next: WorkspaceStage) {
    if (next === "directions" && draft.directions.length === 0) return;
    if (next === "kit" && !draft.releaseKit) return;
    setApiError(null);
    setDraft((prev) => ({ ...prev, stage: next }));
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function handleNewProject() {
    const reset = () => {
      clearDraftStorage();
      setBriefErrors({});
      setApiError(null);
      setSectionErrors({});
      setDraft(createEmptyDraft());
    };

    if (hasMeaningfulWork && !draft.isDemo) {
      setConfirmState({
        title: "Start a new release?",
        description:
          "Your current project draft on this device will be cleared so you can start fresh.",
        confirmLabel: "Start new",
        action: reset,
      });
      return;
    }
    reset();
  }

  function handleClearDraft() {
    if (!hasMeaningfulWork) return;
    setConfirmState({
      title: "Clear current draft?",
      description:
        "This removes your brief, generated directions, and release kit from local storage on this device.",
      confirmLabel: "Clear draft",
      destructive: true,
      action: () => {
        clearDraftStorage();
        setBriefErrors({});
        setApiError(null);
        setSectionErrors({});
        setDraft(createEmptyDraft());
      },
    });
  }

  const isBusy =
    isGeneratingDirections ||
    isGeneratingKit ||
    Object.values(refiningSections).some(Boolean);

  return (
    <div className="flex min-h-screen flex-col bg-canvas text-ink">
      <StudioHeader
        projectName={draft.name}
        onProjectNameChange={(name) =>
          setDraft((prev) => ({ ...prev, name, updatedAt: new Date().toISOString() }))
        }
        stage={draft.stage}
        onStageChange={handleStageChange}
        canOpenDirections={draft.directions.length > 0}
        canOpenKit={Boolean(draft.releaseKit)}
        geminiState={geminiState}
        isDemo={draft.isDemo}
        isBusy={isBusy}
        onNewProject={handleNewProject}
        onResetProject={handleClearDraft}
        hasKit={Boolean(draft.releaseKit) && draft.stage === "kit"}
        onOpenExportMenu={() =>
          exportBarRef.current?.scrollIntoView({ behavior: "smooth", block: "start" })
        }
      />

      <main className="flex-1">
        {draft.stage === "brief" && (
          <BriefStage
            brief={draft.brief}
            onChange={handleBriefChange}
            onSubmit={handleSubmitBrief}
            onLoadExampleBrief={handleLoadExampleBrief}
            onOpenSampleMode={handleOpenSampleMode}
            errors={briefErrors}
            apiError={apiError}
            isGenerating={isGeneratingDirections}
            hasExistingResults={draft.directions.length > 0 || Boolean(draft.releaseKit)}
            isOutdated={directionsOutdated || kitBriefOutdated}
            geminiConfigured={geminiState === "checking" ? null : geminiState !== "config_required"}
          />
        )}

        {draft.stage === "directions" && (
          <DirectionsStage
            brief={draft.brief}
            directions={draft.directions}
            selectedDirectionId={draft.selectedDirectionId}
            onSelectDirection={(id) =>
              setDraft((prev) => ({ ...prev, selectedDirectionId: id }))
            }
            onRegenerateDirections={handleRegenerateDirections}
            onGenerateKit={handleProceedToKit}
            onBackToBrief={() => handleStageChange("brief")}
            isRegenerating={isGeneratingDirections}
            isGeneratingKit={isGeneratingKit}
            isOutdated={directionsOutdated}
            isDemo={draft.isDemo}
            apiError={apiError}
          />
        )}

        {draft.stage === "kit" && draft.releaseKit && (
          <ReleaseKitStage
            projectName={draft.name}
            brief={draft.brief}
            direction={kitOriginalDirection}
            pendingDirection={kitDirectionSwitched ? selectedDirection : null}
            releaseKit={draft.releaseKit}
            selectedTitleIndex={draft.selectedTitleIndex}
            onSelectTitle={(idx) =>
              setDraft((prev) => ({ ...prev, selectedTitleIndex: idx }))
            }
            onUpdateSection={handleUpdateSection}
            onUndoSection={handleUndoSection}
            onRefineSection={handleRefineSection}
            refiningSections={refiningSections}
            sectionErrors={sectionErrors}
            sectionHistory={draft.sectionHistory}
            onBackToDirections={() => handleStageChange("directions")}
            onRegenerateAll={handleRebuildKit}
            isRegeneratingAll={isGeneratingKit}
            isOutdated={kitOutdated}
            isDemo={draft.isDemo}
            exportBarRef={exportBarRef}
          />
        )}
      </main>

      <footer className="mt-12 border-t border-line bg-canvas/80">
        <div className="mx-auto flex max-w-[1440px] flex-col items-start justify-between gap-2 px-4 py-5 text-[11px] text-ink-dim sm:flex-row sm:items-center sm:px-6 lg:px-8">
          <div className="flex items-center gap-3">
            <span className="font-medium text-ink-muted">AfterCut</span>
            <span aria-hidden="true">·</span>
            <span>One idea. A complete release campaign.</span>
          </div>
          <div className="flex items-center gap-3">
            <span>Drafts saved locally in this browser</span>
            <span aria-hidden="true">·</span>
            <span>{draft.isDemo ? "Curated sample mode" : "Gemini API server-side"}</span>
          </div>
        </div>
      </footer>

      <ConfirmModal
        open={Boolean(confirmState)}
        title={confirmState?.title ?? ""}
        description={confirmState?.description ?? ""}
        confirmLabel={confirmState?.confirmLabel ?? "Confirm"}
        destructive={confirmState?.destructive}
        onCancel={() => setConfirmState(null)}
        onConfirm={() => {
          const fn = confirmState?.action;
          setConfirmState(null);
          fn?.();
        }}
      />
    </div>
  );
}
