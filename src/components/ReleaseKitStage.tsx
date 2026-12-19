"use client";

import React, { useRef, useState } from "react";
import {
  ArrowLeft,
  Check,
  Copy,
  Download,
  FileJson,
  FileText,
  RefreshCw,
} from "lucide-react";
import { KitSectionCard } from "./KitSectionCard";
import { ReleasePreview } from "./ReleasePreview";
import {
  YOUTUBE_TITLE_MAX_LENGTH,
  validateReleaseKitTitles,
} from "@/lib/constants";
import {
  copyToClipboard,
  downloadExportFile,
  formatReleaseKitMarkdown,
  type ExportPayload,
} from "@/lib/export";
import type {
  CreativeBrief,
  CreativeDirection,
  RefinementAction,
  ReleaseKit,
  ReleaseKitSectionKey,
} from "@/lib/types";

interface ReleaseKitStageProps {
  projectName: string;
  brief: CreativeBrief;
  direction: CreativeDirection | null;
  pendingDirection?: CreativeDirection | null;
  releaseKit: ReleaseKit;
  selectedTitleIndex: number;
  onSelectTitle: (index: number) => void;
  onUpdateSection: <K extends ReleaseKitSectionKey>(
    key: K,
    value: ReleaseKit[K],
    recordHistory?: boolean
  ) => void;
  onUndoSection: (key: ReleaseKitSectionKey) => void;
  onRefineSection: (
    key: ReleaseKitSectionKey,
    action: RefinementAction,
    customInstruction?: string
  ) => void;
  refiningSections: Partial<Record<ReleaseKitSectionKey, boolean>>;
  sectionErrors: Partial<Record<ReleaseKitSectionKey, string>>;
  sectionHistory: Partial<Record<ReleaseKitSectionKey, ReleaseKit[ReleaseKitSectionKey]>>;
  onBackToDirections: () => void;
  onRegenerateAll: () => void;
  isRegeneratingAll: boolean;
  isOutdated: boolean;
  isDemo: boolean;
  exportBarRef?: React.RefObject<HTMLDivElement | null>;
}

export function ReleaseKitStage({
  projectName,
  brief,
  direction,
  pendingDirection,
  releaseKit,
  selectedTitleIndex,
  onSelectTitle,
  onUpdateSection,
  onUndoSection,
  onRefineSection,
  refiningSections,
  sectionErrors,
  sectionHistory,
  onBackToDirections,
  onRegenerateAll,
  isRegeneratingAll,
  isOutdated,
  isDemo,
  exportBarRef,
}: ReleaseKitStageProps) {
  const [editing, setEditing] = useState<Partial<Record<ReleaseKitSectionKey, boolean>>>({});
  const [copiedAll, setCopiedAll] = useState(false);
  const [exportNotice, setExportNotice] = useState<string | null>(null);
  const [hashtagDraft, setHashtagDraft] = useState("");
  const localExportRef = useRef<HTMLDivElement | null>(null);
  const activeExportRef = exportBarRef ?? localExportRef;

  // Validate ALL YouTube titles included in the release kit (selected & non-selected)
  const titleValidation = validateReleaseKitTitles(
    releaseKit.youtubeTitles,
    selectedTitleIndex
  );
  const canExport = !isOutdated && titleValidation.valid;
  const exportDisabledReason = isOutdated
    ? "Cannot export outdated kit"
    : !titleValidation.valid
    ? titleValidation.firstError || "Fix invalid YouTube titles before exporting"
    : undefined;

  function toggleEdit(key: ReleaseKitSectionKey) {
    if (key === "hashtags" && !editing.hashtags) {
      setHashtagDraft(releaseKit.hashtags.join(" "));
    }
    if (key === "hashtags" && editing.hashtags) {
      const parsed = Array.from(
        new Set(
          hashtagDraft
            .split(/[\s,]+/)
            .map((t) => t.trim().replace(/^#+/, ""))
            .filter(Boolean)
            .map((t) => `#${t}`)
        )
      );
      if (parsed.length > 0) {
        onUpdateSection("hashtags", parsed, true);
      }
    }
    setEditing((prev) => ({ ...prev, [key]: !prev[key] }));
  }

  function buildPayload(): ExportPayload {
    return {
      projectName,
      isDemo,
      brief,
      direction,
      releaseKit,
      selectedTitleIndex,
      exportedAt: new Date().toISOString(),
    };
  }

  async function handleCopyEntireKit() {
    try {
      const md = formatReleaseKitMarkdown(buildPayload());
      const ok = await copyToClipboard(md);
      if (ok) {
        setCopiedAll(true);
        setTimeout(() => setCopiedAll(false), 2000);
      }
    } catch (error) {
      setExportNotice(error instanceof Error ? error.message : "Cannot copy: Invalid content");
      setTimeout(() => setExportNotice(null), 4000);
    }
  }

  function handleExport(format: "md" | "txt" | "json") {
    try {
      const filename = downloadExportFile(format, buildPayload());
      setExportNotice(`Downloaded ${filename}`);
      setTimeout(() => setExportNotice(null), 3200);
    } catch (error) {
      setExportNotice(error instanceof Error ? error.message : "Cannot export: Invalid content");
      setTimeout(() => setExportNotice(null), 4000);
    }
  }

  return (
    <section className="animate-stage-in mx-auto max-w-[1440px] px-4 py-8 sm:px-6 sm:py-10 lg:px-8">
      {/* Header + Export Bar */}
      <div
        ref={activeExportRef}
        className="mb-8 flex flex-col gap-5 border-b border-line pb-6 xl:flex-row xl:items-end xl:justify-between"
      >
        <div>
          <button
            type="button"
            onClick={onBackToDirections}
            className="mb-3 inline-flex items-center gap-1.5 text-[12px] text-ink-muted transition-colors hover:text-ink"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Compare directions
          </button>
          <p className="flex flex-wrap items-center gap-2 font-mono text-[11px] uppercase tracking-[0.2em] text-accent">
            <span>Stage 03 · Release Kit</span>
            {isDemo && (
              <span className="inline-block whitespace-nowrap rounded-sm bg-warn/15 px-1.5 py-0.5 text-[10px] tracking-[0.14em] text-warn">
                Curated Sample
              </span>
            )}
          </p>
          <h1 className="mt-2 font-serif text-4xl font-normal tracking-[-0.02em] text-ink sm:text-[46px] sm:leading-[1.06]">
            Ready for release.
          </h1>
          <p className="mt-2 text-[14px] text-ink-muted">
            <span className="text-ink font-medium">{brief.title}</span>
            {direction && (
              <>
                {" · "}Generated for:{" "}
                <span className="text-accent">{direction.name}</span>
              </>
            )}
            {pendingDirection && (
              <>
                {" · "}
                <span className="text-warn">
                  Selected awaiting rebuild: {pendingDirection.name}
                </span>
              </>
            )}
          </p>
        </div>

        {/* Export actions */}
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={onRegenerateAll}
            disabled={isRegeneratingAll}
            className="inline-flex items-center gap-1.5 rounded-sm border border-line-strong bg-surface px-3 py-2 text-[12px] font-medium text-ink-muted transition-colors hover:border-line-strong hover:bg-card hover:text-ink disabled:opacity-50"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${isRegeneratingAll ? "animate-spin" : ""}`} />
            Rebuild kit
          </button>

          <button
            type="button"
            onClick={handleCopyEntireKit}
            disabled={!canExport}
            className={`inline-flex items-center gap-1.5 rounded-sm border px-3.5 py-2 text-[12px] font-medium transition-colors disabled:cursor-not-allowed disabled:opacity-50 ${
              copiedAll
                ? "border-ok/60 bg-ok/15 text-ok"
                : "border-line-strong bg-surface text-ink hover:border-accent/60 hover:bg-card"
            }`}
            title={exportDisabledReason}
          >
            {copiedAll ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
            {copiedAll ? "Copied kit" : "Copy all"}
          </button>

          <div className="inline-flex items-center rounded-sm border border-accent/50 bg-accent-soft">
            <button
              type="button"
              onClick={() => handleExport("md")}
              disabled={!canExport}
              className="inline-flex items-center gap-1.5 px-3 py-2 text-[12px] font-semibold text-accent transition-colors hover:bg-accent hover:text-canvas disabled:cursor-not-allowed disabled:opacity-50"
              title={exportDisabledReason ?? "Export Markdown (.md)"}
            >
              <Download className="h-3.5 w-3.5" />
              .md
            </button>
            <span className="h-4 w-px bg-accent/30" aria-hidden="true" />
            <button
              type="button"
              onClick={() => handleExport("txt")}
              disabled={!canExport}
              className="inline-flex items-center gap-1 px-2.5 py-2 text-[12px] font-medium text-accent transition-colors hover:bg-accent hover:text-canvas disabled:cursor-not-allowed disabled:opacity-50"
              title={exportDisabledReason ?? "Export Plain Text (.txt)"}
            >
              <FileText className="h-3.5 w-3.5" />
              .txt
            </button>
            <span className="h-4 w-px bg-accent/30" aria-hidden="true" />
            <button
              type="button"
              onClick={() => handleExport("json")}
              disabled={!canExport}
              className="inline-flex items-center gap-1 px-2.5 py-2 text-[12px] font-medium text-accent transition-colors hover:bg-accent hover:text-canvas disabled:cursor-not-allowed disabled:opacity-50"
              title={exportDisabledReason ?? "Export JSON (.json)"}
            >
              <FileJson className="h-3.5 w-3.5" />
              .json
            </button>
          </div>
        </div>
      </div>

      {exportNotice && (
        <div
          role={exportNotice.includes("Cannot") || exportNotice.includes("error") ? "alert" : "status"}
          className={`mb-5 rounded-sm border px-4 py-2.5 text-[12px] ${
            exportNotice.includes("Cannot") || exportNotice.includes("error")
              ? "border-err/40 bg-err/10 text-err"
              : "border-ok/40 bg-ok/10 text-ok"
          }`}
        >
          {exportNotice.includes("Downloaded") && `${exportNotice} — reflects your latest edits.`}
          {!exportNotice.includes("Downloaded") && exportNotice}
        </div>
      )}

      {isOutdated && (
        <div
          role="status"
          className="mb-6 rounded-sm border border-warn/40 bg-warn/10 px-4 py-3 text-[13px] text-ink"
        >
          <strong className="font-medium text-warn">Outdated release kit:</strong>{" "}
          {pendingDirection && direction ? (
            <>
              This kit was generated for <strong>{direction.name}</strong>, while{" "}
              <strong>{pendingDirection.name}</strong> is now selected. Click{" "}
              <strong>Rebuild kit</strong> to generate fresh copy (your current kit and edits stay safe until you confirm).
            </>
          ) : (
            <>
              Your brief or selected direction changed since this kit was generated. Click{" "}
              <strong>Rebuild kit</strong> to sync it (your current edits stay until you confirm).
            </>
          )}
        </div>
      )}

      {/* Main 2-column Studio Layout */}
      <div className="grid gap-7 xl:grid-cols-[1fr_380px] xl:items-start">
        <div className="space-y-5">
          {/* A. YouTube Titles */}
          <KitSectionCard
            sectionKey="youtubeTitles"
            code="A"
            title="YouTube Titles"
            subtitle="Pick your preferred title — it updates the live preview immediately."
            copyText={releaseKit.youtubeTitles
              .map((t, i) => `${i + 1}. ${t}`)
              .join("\n")}
            isEditing={Boolean(editing.youtubeTitles)}
            onToggleEdit={() => toggleEdit("youtubeTitles")}
            canUndo={Boolean(sectionHistory.youtubeTitles)}
            onUndo={() => onUndoSection("youtubeTitles")}
            isRefining={Boolean(refiningSections.youtubeTitles)}
            isDisabled={isOutdated}
            error={sectionErrors.youtubeTitles ?? null}
            onRefine={(action, note) => onRefineSection("youtubeTitles", action, note)}
            availableActions={["regenerate", "shorter", "engaging", "cinematic"]}
          >
            <div className="space-y-2.5">
              {releaseKit.youtubeTitles.map((title, idx) => {
                const isSelected = idx === selectedTitleIndex;
                const titleError = titleValidation.errorsByIndex[idx];
                const overLimit = title.length > YOUTUBE_TITLE_MAX_LENGTH;

                if (editing.youtubeTitles) {
                  return (
                    <div key={idx} className="space-y-1">
                      <div className="flex items-center gap-2.5">
                        <span className="font-mono text-[10px] text-ink-dim w-4 shrink-0">
                          0{idx + 1}
                        </span>
                        <input
                          type="text"
                          value={title}
                          maxLength={YOUTUBE_TITLE_MAX_LENGTH}
                          aria-invalid={Boolean(titleError)}
                          onChange={(e) => {
                            const next = [...releaseKit.youtubeTitles];
                            next[idx] = e.target.value;
                            onUpdateSection("youtubeTitles", next, false);
                          }}
                          className={`min-w-0 flex-1 rounded-sm border bg-canvas px-3 py-2 text-[13px] text-ink focus:border-accent focus:outline-none ${
                            titleError ? "border-err" : "border-line-strong"
                          }`}
                        />
                        <span
                          className={`font-mono text-[10px] shrink-0 w-12 text-right ${
                            titleError ? "text-err" : "text-ink-dim"
                          }`}
                        >
                          {title.length}/{YOUTUBE_TITLE_MAX_LENGTH}
                        </span>
                      </div>
                      {titleError && (
                        <p className="pl-6 text-[11px] text-err" role="alert">
                          {titleError}
                        </p>
                      )}
                    </div>
                  );
                }

                return (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => onSelectTitle(idx)}
                    aria-pressed={isSelected}
                    className={`flex w-full items-start justify-between gap-3 rounded-sm border px-3.5 py-2.5 text-left transition-colors ${
                      isSelected
                        ? "border-accent bg-accent-soft/70"
                        : "border-line bg-canvas hover:border-line-strong"
                    }`}
                  >
                    <div className="flex min-w-0 items-start gap-2.5">
                      <span
                        className={`mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded-sm border ${
                          isSelected
                            ? "border-accent bg-accent text-canvas"
                            : "border-line-strong text-transparent"
                        }`}
                        aria-hidden="true"
                      >
                        <Check className="h-3 w-3 stroke-[3]" />
                      </span>
                      <span className="text-[13px] font-medium leading-snug text-ink">
                        {title}
                      </span>
                    </div>
                    <span
                      className={`shrink-0 font-mono text-[10px] pt-0.5 ${
                        overLimit ? "text-err" : "text-ink-dim"
                      }`}
                    >
                      {title.length}/{YOUTUBE_TITLE_MAX_LENGTH}
                    </span>
                  </button>
                );
              })}
            </div>
          </KitSectionCard>

          {/* B. YouTube Description */}
          <KitSectionCard
            sectionKey="youtubeDescription"
            code="B"
            title="YouTube Description"
            subtitle="Verified credits only — no fabricated links, cast, or release dates."
            copyText={releaseKit.youtubeDescription}
            isEditing={Boolean(editing.youtubeDescription)}
            onToggleEdit={() => toggleEdit("youtubeDescription")}
            canUndo={Boolean(sectionHistory.youtubeDescription)}
            onUndo={() => onUndoSection("youtubeDescription")}
            isRefining={Boolean(refiningSections.youtubeDescription)}
            isDisabled={isOutdated}
            error={sectionErrors.youtubeDescription ?? null}
            onRefine={(action, note) =>
              onRefineSection("youtubeDescription", action, note)
            }
            availableActions={["regenerate", "shorter", "engaging", "cinematic"]}
          >
            {editing.youtubeDescription ? (
              <textarea
                rows={7}
                value={releaseKit.youtubeDescription}
                onChange={(e) =>
                  onUpdateSection("youtubeDescription", e.target.value, false)
                }
                className="w-full resize-y rounded-sm border border-line-strong bg-canvas px-3.5 py-2.5 text-[13px] leading-relaxed text-ink focus:border-accent focus:outline-none"
              />
            ) : (
              <p className="whitespace-pre-line text-[13px] leading-relaxed text-ink/90">
                {releaseKit.youtubeDescription}
              </p>
            )}
          </KitSectionCard>

          {/* C. Hashtags */}
          <KitSectionCard
            sectionKey="hashtags"
            code="C"
            title="Hashtags"
            subtitle={`${releaseKit.hashtags.length} unique tags formatted for copy-paste.`}
            copyText={releaseKit.hashtags.join(" ")}
            isEditing={Boolean(editing.hashtags)}
            onToggleEdit={() => toggleEdit("hashtags")}
            canUndo={Boolean(sectionHistory.hashtags)}
            onUndo={() => onUndoSection("hashtags")}
            isRefining={Boolean(refiningSections.hashtags)}
            isDisabled={isOutdated}
            error={sectionErrors.hashtags ?? null}
            onRefine={(action, note) => onRefineSection("hashtags", action, note)}
            availableActions={["regenerate", "shorter"]}
          >
            {editing.hashtags ? (
              <div>
                <textarea
                  rows={3}
                  value={hashtagDraft}
                  onChange={(e) => setHashtagDraft(e.target.value)}
                  placeholder="#ShortFilm #IndieCinema"
                  className="w-full resize-y rounded-sm border border-line-strong bg-canvas px-3.5 py-2.5 font-mono text-[12px] text-ink focus:border-accent focus:outline-none"
                />
                <p className="mt-1.5 text-[11px] text-ink-dim">
                  Separate with spaces or commas. Click <strong>Done</strong> to deduplicate and format.
                </p>
              </div>
            ) : (
              <div className="flex flex-wrap gap-2">
                {releaseKit.hashtags.map((tag) => (
                  <span
                    key={tag}
                    className="rounded-sm border border-line bg-canvas px-2.5 py-1 font-mono text-[12px] text-accent"
                  >
                    {tag}
                  </span>
                ))}
              </div>
            )}
          </KitSectionCard>

          {/* D. Instagram Caption */}
          <KitSectionCard
            sectionKey="instagramCaption"
            code="D"
            title="Instagram Caption"
            subtitle="Aligned with your chosen direction's tone."
            copyText={releaseKit.instagramCaption}
            isEditing={Boolean(editing.instagramCaption)}
            onToggleEdit={() => toggleEdit("instagramCaption")}
            canUndo={Boolean(sectionHistory.instagramCaption)}
            onUndo={() => onUndoSection("instagramCaption")}
            isRefining={Boolean(refiningSections.instagramCaption)}
            isDisabled={isOutdated}
            error={sectionErrors.instagramCaption ?? null}
            onRefine={(action, note) =>
              onRefineSection("instagramCaption", action, note)
            }
            availableActions={["regenerate", "shorter", "engaging", "cinematic"]}
          >
            {editing.instagramCaption ? (
              <textarea
                rows={5}
                value={releaseKit.instagramCaption}
                onChange={(e) =>
                  onUpdateSection("instagramCaption", e.target.value, false)
                }
                className="w-full resize-y rounded-sm border border-line-strong bg-canvas px-3.5 py-2.5 text-[13px] leading-relaxed text-ink focus:border-accent focus:outline-none"
              />
            ) : (
              <p className="whitespace-pre-line text-[13px] leading-relaxed text-ink/90">
                {releaseKit.instagramCaption}
              </p>
            )}
          </KitSectionCard>

          {/* E. Short-Form Video Concept */}
          <KitSectionCard
            sectionKey="shortFormConcept"
            code="E"
            title="Short-Form Video Concept"
            subtitle="Text-based 15–30 second promotional plan (not a generated video)."
            copyText={[
              `Hook: ${releaseKit.shortFormConcept.hook}`,
              `Concept: ${releaseKit.shortFormConcept.concept}`,
              `Visual Sequence:\n${releaseKit.shortFormConcept.visualSequence}`,
              `CTA: ${releaseKit.shortFormConcept.cta}`,
            ].join("\n\n")}
            isEditing={Boolean(editing.shortFormConcept)}
            onToggleEdit={() => toggleEdit("shortFormConcept")}
            canUndo={Boolean(sectionHistory.shortFormConcept)}
            onUndo={() => onUndoSection("shortFormConcept")}
            isRefining={Boolean(refiningSections.shortFormConcept)}
            isDisabled={isOutdated}
            error={sectionErrors.shortFormConcept ?? null}
            onRefine={(action, note) =>
              onRefineSection("shortFormConcept", action, note)
            }
            availableActions={["regenerate", "shorter", "engaging", "cinematic"]}
          >
            {editing.shortFormConcept ? (
              <div className="space-y-3">
                {(
                  [
                    ["hook", "Opening Hook", 2],
                    ["concept", "Concept (15–30s)", 2],
                    ["visualSequence", "Visual Sequence", 5],
                    ["cta", "Closing Call to Action", 2],
                  ] as const
                ).map(([field, label, rows]) => (
                  <div key={field}>
                    <label className="mb-1 block font-mono text-[10px] uppercase tracking-[0.14em] text-ink-dim">
                      {label}
                    </label>
                    <textarea
                      rows={rows}
                      value={releaseKit.shortFormConcept[field]}
                      onChange={(e) =>
                        onUpdateSection(
                          "shortFormConcept",
                          {
                            ...releaseKit.shortFormConcept,
                            [field]: e.target.value,
                          },
                          false
                        )
                      }
                      className="w-full resize-y rounded-sm border border-line-strong bg-canvas px-3 py-2 text-[12px] leading-relaxed text-ink focus:border-accent focus:outline-none"
                    />
                  </div>
                ))}
              </div>
            ) : (
              <dl className="space-y-3.5 text-[13px]">
                <div>
                  <dt className="font-mono text-[10px] uppercase tracking-[0.14em] text-ink-dim">
                    Opening Hook
                  </dt>
                  <dd className="mt-1 leading-relaxed text-ink">
                    {releaseKit.shortFormConcept.hook}
                  </dd>
                </div>
                <div>
                  <dt className="font-mono text-[10px] uppercase tracking-[0.14em] text-ink-dim">
                    Concept
                  </dt>
                  <dd className="mt-1 leading-relaxed text-ink-muted">
                    {releaseKit.shortFormConcept.concept}
                  </dd>
                </div>
                <div>
                  <dt className="font-mono text-[10px] uppercase tracking-[0.14em] text-ink-dim">
                    Visual Sequence
                  </dt>
                  <dd className="mt-1 whitespace-pre-line rounded-sm border border-line bg-canvas px-3.5 py-2.5 font-mono text-[12px] leading-relaxed text-ink/90">
                    {releaseKit.shortFormConcept.visualSequence}
                  </dd>
                </div>
                <div>
                  <dt className="font-mono text-[10px] uppercase tracking-[0.14em] text-ink-dim">
                    Closing CTA
                  </dt>
                  <dd className="mt-1 text-accent">{releaseKit.shortFormConcept.cta}</dd>
                </div>
              </dl>
            )}
          </KitSectionCard>

          {/* F. Thumbnail Concept */}
          <KitSectionCard
            sectionKey="thumbnailConcept"
            code="F"
            title="Thumbnail Concept"
            subtitle="Art direction blueprint for your design or photography team."
            copyText={[
              `Subject: ${releaseKit.thumbnailConcept.subject}`,
              `Composition: ${releaseKit.thumbnailConcept.composition}`,
              `Lighting: ${releaseKit.thumbnailConcept.lighting}`,
              `Palette: ${releaseKit.thumbnailConcept.palette}`,
              `Text Overlay: ${releaseKit.thumbnailConcept.textOverlay || "None"}`,
            ].join("\n")}
            isEditing={Boolean(editing.thumbnailConcept)}
            onToggleEdit={() => toggleEdit("thumbnailConcept")}
            canUndo={Boolean(sectionHistory.thumbnailConcept)}
            onUndo={() => onUndoSection("thumbnailConcept")}
            isRefining={Boolean(refiningSections.thumbnailConcept)}
            isDisabled={isOutdated}
            error={sectionErrors.thumbnailConcept ?? null}
            onRefine={(action, note) =>
              onRefineSection("thumbnailConcept", action, note)
            }
            availableActions={["regenerate", "shorter", "cinematic"]}
          >
            {editing.thumbnailConcept ? (
              <div className="grid gap-3 sm:grid-cols-2">
                {(
                  [
                    ["subject", "Main Subject"],
                    ["composition", "Composition"],
                    ["lighting", "Lighting"],
                    ["palette", "Colour Palette"],
                    ["textOverlay", "Optional Text Overlay"],
                  ] as const
                ).map(([field, label]) => (
                  <div
                    key={field}
                    className={field === "textOverlay" ? "sm:col-span-2" : ""}
                  >
                    <label className="mb-1 block font-mono text-[10px] uppercase tracking-[0.14em] text-ink-dim">
                      {label}
                    </label>
                    <input
                      type="text"
                      value={releaseKit.thumbnailConcept[field]}
                      onChange={(e) =>
                        onUpdateSection(
                          "thumbnailConcept",
                          {
                            ...releaseKit.thumbnailConcept,
                            [field]: e.target.value,
                          },
                          false
                        )
                      }
                      className="w-full rounded-sm border border-line-strong bg-canvas px-3 py-2 text-[12px] text-ink focus:border-accent focus:outline-none"
                    />
                  </div>
                ))}
              </div>
            ) : (
              <dl className="grid gap-4 text-[13px] sm:grid-cols-2">
                <div>
                  <dt className="font-mono text-[10px] uppercase tracking-[0.14em] text-ink-dim">
                    Main Subject
                  </dt>
                  <dd className="mt-1 leading-relaxed text-ink">
                    {releaseKit.thumbnailConcept.subject}
                  </dd>
                </div>
                <div>
                  <dt className="font-mono text-[10px] uppercase tracking-[0.14em] text-ink-dim">
                    Composition
                  </dt>
                  <dd className="mt-1 leading-relaxed text-ink-muted">
                    {releaseKit.thumbnailConcept.composition}
                  </dd>
                </div>
                <div>
                  <dt className="font-mono text-[10px] uppercase tracking-[0.14em] text-ink-dim">
                    Lighting
                  </dt>
                  <dd className="mt-1 leading-relaxed text-ink-muted">
                    {releaseKit.thumbnailConcept.lighting}
                  </dd>
                </div>
                <div>
                  <dt className="font-mono text-[10px] uppercase tracking-[0.14em] text-ink-dim">
                    Colour Palette
                  </dt>
                  <dd className="mt-1 leading-relaxed text-ink-muted">
                    {releaseKit.thumbnailConcept.palette}
                  </dd>
                </div>
                <div className="sm:col-span-2 border-t border-line pt-3">
                  <dt className="font-mono text-[10px] uppercase tracking-[0.14em] text-ink-dim">
                    Optional Text Overlay
                  </dt>
                  <dd className="mt-1 font-serif text-xl text-accent">
                    {releaseKit.thumbnailConcept.textOverlay || "None recommended"}
                  </dd>
                </div>
              </dl>
            )}
          </KitSectionCard>

          {/* G. Thumbnail AI Prompt */}
          <KitSectionCard
            sectionKey="thumbnailPrompt"
            code="G"
            title="Thumbnail AI Image Prompt"
            subtitle="Ready-to-paste text prompt for your studio's image-generation tool."
            copyText={releaseKit.thumbnailPrompt}
            isEditing={Boolean(editing.thumbnailPrompt)}
            onToggleEdit={() => toggleEdit("thumbnailPrompt")}
            canUndo={Boolean(sectionHistory.thumbnailPrompt)}
            onUndo={() => onUndoSection("thumbnailPrompt")}
            isRefining={Boolean(refiningSections.thumbnailPrompt)}
            isDisabled={isOutdated}
            error={sectionErrors.thumbnailPrompt ?? null}
            onRefine={(action, note) =>
              onRefineSection("thumbnailPrompt", action, note)
            }
            availableActions={["regenerate", "shorter", "cinematic"]}
          >
            {editing.thumbnailPrompt ? (
              <textarea
                rows={4}
                value={releaseKit.thumbnailPrompt}
                onChange={(e) =>
                  onUpdateSection("thumbnailPrompt", e.target.value, false)
                }
                className="w-full resize-y rounded-sm border border-line-strong bg-canvas px-3.5 py-2.5 font-mono text-[12px] leading-relaxed text-ink focus:border-accent focus:outline-none"
              />
            ) : (
              <div className="rounded-sm border border-line bg-canvas p-3.5 font-mono text-[12px] leading-relaxed text-ink-muted">
                {releaseKit.thumbnailPrompt}
              </div>
            )}
          </KitSectionCard>

          {/* H. Pinned YouTube Comment */}
          <KitSectionCard
            sectionKey="pinnedComment"
            code="H"
            title="Pinned YouTube Comment"
            subtitle="Invites genuine audience conversation without bait."
            copyText={releaseKit.pinnedComment}
            isEditing={Boolean(editing.pinnedComment)}
            onToggleEdit={() => toggleEdit("pinnedComment")}
            canUndo={Boolean(sectionHistory.pinnedComment)}
            onUndo={() => onUndoSection("pinnedComment")}
            isRefining={Boolean(refiningSections.pinnedComment)}
            isDisabled={isOutdated}
            error={sectionErrors.pinnedComment ?? null}
            onRefine={(action, note) =>
              onRefineSection("pinnedComment", action, note)
            }
            availableActions={["regenerate", "shorter", "engaging"]}
          >
            {editing.pinnedComment ? (
              <textarea
                rows={3}
                value={releaseKit.pinnedComment}
                onChange={(e) =>
                  onUpdateSection("pinnedComment", e.target.value, false)
                }
                className="w-full resize-y rounded-sm border border-line-strong bg-canvas px-3.5 py-2.5 text-[13px] leading-relaxed text-ink focus:border-accent focus:outline-none"
              />
            ) : (
              <p className="border-l-2 border-accent pl-3.5 text-[13px] leading-relaxed text-ink/90">
                {releaseKit.pinnedComment}
              </p>
            )}
          </KitSectionCard>
        </div>

        {/* Sticky Live Preview Sidebar */}
        <aside className="xl:sticky xl:top-24 space-y-4">
          <ReleasePreview
            brief={brief}
            direction={direction}
            releaseKit={releaseKit}
            selectedTitleIndex={selectedTitleIndex}
            isDemo={isDemo}
          />
          <p className="px-1 text-[11px] leading-relaxed text-ink-dim">
            Drafts are stored locally on this device. Always review copy and verified credits before publishing.
          </p>
        </aside>
      </div>
    </section>
  );
}
