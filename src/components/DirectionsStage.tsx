"use client";

import React from "react";
import { ArrowLeft, ArrowRight, Check, Loader2, RefreshCw } from "lucide-react";
import type { CreativeBrief, CreativeDirection } from "@/lib/types";

interface DirectionsStageProps {
  brief: CreativeBrief;
  directions: CreativeDirection[];
  selectedDirectionId: string | null;
  onSelectDirection: (id: string) => void;
  onRegenerateDirections: () => void;
  onGenerateKit: () => void;
  onBackToBrief: () => void;
  isRegenerating: boolean;
  isGeneratingKit: boolean;
  isOutdated: boolean;
  isDemo: boolean;
  apiError: string | null;
}

export function DirectionsStage({
  brief,
  directions,
  selectedDirectionId,
  onSelectDirection,
  onRegenerateDirections,
  onGenerateKit,
  onBackToBrief,
  isRegenerating,
  isGeneratingKit,
  isOutdated,
  isDemo,
  apiError,
}: DirectionsStageProps) {
  const selectedDirection =
    directions.find((d) => d.id === selectedDirectionId) ?? null;

  return (
    <section className="animate-stage-in mx-auto max-w-[1360px] px-4 py-8 sm:px-6 sm:py-10 lg:px-8">
      {/* Header */}
      <div className="mb-8 flex flex-col gap-4 border-b border-line pb-6 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <button
            type="button"
            onClick={onBackToBrief}
            className="mb-3 inline-flex items-center gap-1.5 text-[12px] text-ink-muted transition-colors hover:text-ink"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Edit creative brief
          </button>
          <p className="flex flex-wrap items-center gap-2 font-mono text-[11px] uppercase tracking-[0.2em] text-accent">
            <span>Stage 02 · Creative Direction</span>
            {isDemo && (
              <span className="inline-block whitespace-nowrap rounded-sm bg-warn/15 px-1.5 py-0.5 text-[10px] tracking-[0.14em] text-warn">
                Curated Sample
              </span>
            )}
          </p>
          <h1 className="mt-2 font-serif text-4xl font-normal tracking-[-0.02em] text-ink sm:text-[46px] sm:leading-[1.06]">
            Find your angle for{" "}
            <span className="italic text-accent">{brief.title || "this release"}</span>.
          </h1>
          <p className="mt-2 max-w-2xl text-[14px] leading-relaxed text-ink-muted">
            Compare three distinct campaign strategies. Whichever direction you lock in shapes every title, caption, visual note, and prompt in your release kit.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={onRegenerateDirections}
            disabled={isRegenerating || isGeneratingKit}
            className="inline-flex items-center gap-2 rounded-sm border border-line-strong bg-surface px-4 py-2.5 text-[12px] font-medium text-ink transition-colors hover:border-accent/60 hover:bg-card disabled:cursor-not-allowed disabled:opacity-60"
          >
            {isRegenerating ? (
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
            ) : (
              <RefreshCw className="h-3.5 w-3.5 text-ink-muted" />
            )}
            {isRegenerating ? "Rethinking…" : "Regenerate 3 angles"}
          </button>

          <button
            type="button"
            onClick={onGenerateKit}
            disabled={!selectedDirection || isGeneratingKit || isRegenerating}
            className="inline-flex items-center gap-2 rounded-sm bg-accent px-5 py-2.5 text-[13px] font-semibold text-canvas transition-colors hover:bg-accent-hover disabled:cursor-not-allowed disabled:opacity-50"
          >
            {isGeneratingKit ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                Building release kit…
              </>
            ) : (
              <>
                Build release kit
                <ArrowRight className="h-4 w-4" />
              </>
            )}
          </button>
        </div>
      </div>

      {isOutdated && (
        <div
          role="status"
          className="mb-6 flex flex-col justify-between gap-3 rounded-sm border border-warn/40 bg-warn/10 px-4 py-3 text-[13px] text-ink sm:flex-row sm:items-center"
        >
          <span>
            <strong className="font-medium text-warn">Outdated directions:</strong>{" "}
            Your brief changed after these angles were created.
          </span>
          <button
            type="button"
            onClick={onRegenerateDirections}
            disabled={isRegenerating}
            className="shrink-0 rounded-sm border border-warn/50 px-3 py-1 text-[12px] font-medium text-warn hover:bg-warn/15"
          >
            Refresh with new brief
          </button>
        </div>
      )}

      {apiError && (
        <div
          role="alert"
          className="mb-6 rounded-sm border border-err/50 bg-err/10 px-4 py-3 text-[13px] text-ink"
        >
          <strong className="font-medium text-err">Something went wrong:</strong> {apiError}
        </div>
      )}

      {/* Three-column editorial comparison */}
      <div className="grid gap-5 lg:grid-cols-3">
        {directions.map((dir, index) => {
          const isSelected = dir.id === selectedDirectionId;
          return (
            <article
              key={dir.id}
              onClick={() => onSelectDirection(dir.id)}
              className={`group relative flex cursor-pointer flex-col rounded-sm border p-6 transition-all duration-200 ${
                isSelected
                  ? "border-accent bg-card ring-1 ring-accent/40"
                  : "border-line bg-surface hover:border-line-strong hover:bg-card/80"
              }`}
            >
              {/* Top amber splice indicator when selected */}
              <div
                className={`absolute inset-x-0 top-0 h-[3px] transition-opacity ${
                  isSelected ? "bg-accent opacity-100" : "bg-line-strong opacity-0 group-hover:opacity-60"
                }`}
                aria-hidden="true"
              />

              <div className="flex items-start justify-between gap-3">
                <div>
                  <span className="font-mono text-[10px] uppercase tracking-[0.18em] text-ink-dim">
                    Angle 0{index + 1}
                  </span>
                  <h2 className="mt-1.5 font-serif text-[29px] leading-[1.1] tracking-[-0.015em] text-ink">
                    {dir.name}
                  </h2>
                </div>

                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    onSelectDirection(dir.id);
                  }}
                  aria-pressed={isSelected}
                  aria-label={`Select direction ${dir.name}`}
                  className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-sm border transition-colors ${
                    isSelected
                      ? "border-accent bg-accent text-canvas"
                      : "border-line-strong bg-canvas text-transparent group-hover:border-accent/60"
                  }`}
                >
                  <Check className="h-4 w-4 stroke-[2.5]" />
                </button>
              </div>

              {/* Sample Title Callout - Moved higher for easier comparison */}
              <div className="mt-4 rounded-sm border border-line bg-canvas/70 p-3.5">
                <p className="font-mono text-[9px] uppercase tracking-[0.16em] text-accent">
                  Sample YouTube Title
                </p>
                <p className="mt-1.5 text-[14px] font-medium leading-snug text-ink">
                  {dir.sampleTitle}
                </p>
              </div>

              <p className="mt-4 text-[13px] leading-relaxed text-ink-muted">
                {dir.strategy}
              </p>

              <dl className="mt-5 flex-1 space-y-3.5 text-[12px]">
                <div>
                  <dt className="font-mono text-[10px] uppercase tracking-[0.14em] text-ink-dim">
                    Audience Hook
                  </dt>
                  <dd className="mt-1 leading-relaxed text-ink">&ldquo;{dir.audienceHook}&rdquo;</dd>
                </div>

                <div>
                  <dt className="font-mono text-[10px] uppercase tracking-[0.14em] text-ink-dim">
                    Tone
                  </dt>
                  <dd className="mt-1 text-ink-muted">{dir.tone}</dd>
                </div>

                <div>
                  <dt className="font-mono text-[10px] uppercase tracking-[0.14em] text-ink-dim">
                    Visual Direction
                  </dt>
                  <dd className="mt-1 leading-relaxed text-ink-muted">{dir.visualDirection}</dd>
                </div>

                <div>
                  <dt className="font-mono text-[10px] uppercase tracking-[0.14em] text-ink-dim">
                    Thumbnail Frame
                  </dt>
                  <dd className="mt-1 leading-relaxed text-ink-muted">{dir.thumbnailConcept}</dd>
                </div>

                <div className="border-t border-line pt-3">
                  <dt className="font-mono text-[10px] uppercase tracking-[0.14em] text-ink-dim">
                    Why It Fits
                  </dt>
                  <dd className="mt-1 leading-relaxed text-ink-muted">{dir.whyItFits}</dd>
                </div>
              </dl>

              <div className="mt-6 pt-1">
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    onSelectDirection(dir.id);
                  }}
                  className={`w-full rounded-sm border py-2.5 text-[12px] font-medium transition-colors ${
                    isSelected
                      ? "border-accent bg-accent-soft text-accent"
                      : "border-line-strong bg-canvas text-ink-muted hover:border-accent/60 hover:text-ink"
                  }`}
                >
                  {isSelected ? "Selected direction" : "Select this direction"}
                </button>
              </div>
            </article>
          );
        })}
      </div>

      {/* Bottom CTA bar */}
      <div className="mt-8 flex flex-col items-start justify-between gap-4 rounded-sm border border-line bg-surface px-5 py-4 sm:flex-row sm:items-center">
        <div className="text-[13px] text-ink-muted">
          {selectedDirection ? (
            <>
              Locked in: <strong className="font-medium text-ink">{selectedDirection.name}</strong>{" "}
              <span className="text-ink-dim">— {selectedDirection.tone}</span>
            </>
          ) : (
            "Select one of the three angles above to generate your release kit."
          )}
        </div>
        <button
          type="button"
          onClick={onGenerateKit}
          disabled={!selectedDirection || isGeneratingKit || isRegenerating}
          className="inline-flex items-center gap-2 rounded-sm bg-accent px-5 py-2.5 text-[13px] font-semibold text-canvas transition-colors hover:bg-accent-hover disabled:cursor-not-allowed disabled:opacity-50"
        >
          {isGeneratingKit ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" />
              Building release kit…
            </>
          ) : (
            <>
              Build complete release kit
              <ArrowRight className="h-4 w-4" />
            </>
          )}
        </button>
      </div>
    </section>
  );
}
