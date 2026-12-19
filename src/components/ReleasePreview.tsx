"use client";

import React, { useState } from "react";
import { Film, Music2 } from "lucide-react";
import type { CreativeBrief, CreativeDirection, ReleaseKit } from "@/lib/types";

interface ReleasePreviewProps {
  brief: CreativeBrief;
  direction: CreativeDirection | null;
  releaseKit: ReleaseKit;
  selectedTitleIndex: number;
  isDemo: boolean;
}

export function ReleasePreview({
  brief,
  direction,
  releaseKit,
  selectedTitleIndex,
  isDemo,
}: ReleasePreviewProps) {
  const [tab, setTab] = useState<"release" | "social">("release");

  const activeTitle =
    releaseKit.youtubeTitles[selectedTitleIndex] ??
    releaseKit.youtubeTitles[0] ??
    brief.title;

  const descriptionExcerpt =
    releaseKit.youtubeDescription.length > 210
      ? releaseKit.youtubeDescription.slice(0, 210).trimEnd() + "…"
      : releaseKit.youtubeDescription;

  const visibleTags = releaseKit.hashtags.slice(0, 6);

  return (
    <div className="rounded-sm border border-line bg-surface">
      {/* Header + Tab Switch */}
      <div className="flex items-center justify-between border-b border-line px-4 py-3">
        <div>
          <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-accent">
            Live Preview
          </p>
          <p className="text-[11px] text-ink-dim">
            Updates instantly as you edit
          </p>
        </div>

        <div className="inline-flex rounded-sm border border-line bg-canvas p-0.5">
          <button
            type="button"
            onClick={() => setTab("release")}
            className={`rounded-sm px-2.5 py-1 text-[11px] font-medium transition-colors ${
              tab === "release"
                ? "bg-card text-ink"
                : "text-ink-dim hover:text-ink-muted"
            }`}
          >
            Video
          </button>
          <button
            type="button"
            onClick={() => setTab("social")}
            className={`rounded-sm px-2.5 py-1 text-[11px] font-medium transition-colors ${
              tab === "social"
                ? "bg-card text-ink"
                : "text-ink-dim hover:text-ink-muted"
            }`}
          >
            Caption
          </button>
        </div>
      </div>

      {tab === "release" ? (
        <div className="p-4">
          {/* Original 16:9 Art-Directed Thumbnail Concept Placeholder */}
          <div className="relative aspect-video w-full overflow-hidden rounded-sm border border-line-strong bg-canvas">
            {/* Subtle atmospheric vignette */}
            <div
              className="absolute inset-0"
              style={{
                background:
                  brief.contentType === "film"
                    ? "radial-gradient(circle at 72% 40%, rgba(224,109,59,0.22), rgba(13,13,12,0.92) 68%)"
                    : "radial-gradient(circle at 28% 35%, rgba(224,109,59,0.20), rgba(13,13,12,0.94) 68%)",
              }}
              aria-hidden="true"
            />
            {/* Minimal viewfinder frame corners */}
            <div className="pointer-events-none absolute inset-3 border border-ink/10" aria-hidden="true" />

            <div className="relative flex h-full flex-col justify-between p-4">
              <div className="flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 rounded-sm bg-canvas/70 px-2 py-0.5 font-mono text-[9px] uppercase tracking-[0.14em] text-ink-muted ring-1 ring-line-strong">
                  {brief.contentType === "film" ? (
                    <Film className="h-2.5 w-2.5 text-accent" />
                  ) : (
                    <Music2 className="h-2.5 w-2.5 text-accent" />
                  )}
                  Thumbnail Placeholder
                </span>
                {isDemo && (
                  <span className="font-mono text-[9px] uppercase tracking-[0.12em] text-warn">
                    Sample
                  </span>
                )}
              </div>

              <div className="max-w-[85%]">
                {releaseKit.thumbnailConcept.textOverlay ? (
                  <p className="font-serif text-2xl leading-none tracking-[0.02em] text-ink drop-shadow sm:text-3xl">
                    {releaseKit.thumbnailConcept.textOverlay}
                  </p>
                ) : (
                  <p className="font-serif italic text-xl leading-tight text-ink/90">
                    {brief.title}
                  </p>
                )}
                <p className="mt-1.5 line-clamp-2 text-[11px] leading-snug text-ink-muted">
                  {releaseKit.thumbnailConcept.subject}
                </p>
              </div>
            </div>
          </div>

          {/* Selected Title + Copy Meta */}
          <div className="mt-4">
            <div className="mb-1 flex items-center justify-between">
              <span className="font-mono text-[9px] uppercase tracking-[0.14em] text-ink-dim">
                Selected Title
              </span>
              <span
                className={`font-mono text-[10px] ${
                  activeTitle.length > 100 ? "text-err" : "text-ink-dim"
                }`}
              >
                {activeTitle.length}/100
              </span>
            </div>
            <h4 className="text-[15px] font-semibold leading-snug text-ink">
              {activeTitle}
            </h4>

            {brief.creator && (
              <p className="mt-1 text-[12px] text-ink-muted">{brief.creator}</p>
            )}

            <div className="mt-3 border-t border-line pt-3">
              <p className="whitespace-pre-line text-[12px] leading-relaxed text-ink-muted">
                {descriptionExcerpt}
              </p>
            </div>

            {visibleTags.length > 0 && (
              <div className="mt-3 flex flex-wrap gap-1.5">
                {visibleTags.map((tag) => (
                  <span
                    key={tag}
                    className="font-mono text-[11px] text-accent/90"
                  >
                    {tag}
                  </span>
                ))}
                {releaseKit.hashtags.length > 6 && (
                  <span className="font-mono text-[11px] text-ink-dim">
                    +{releaseKit.hashtags.length - 6} more
                  </span>
                )}
              </div>
            )}
          </div>
        </div>
      ) : (
        <div className="p-4">
          {/* Original Social Caption Card */}
          <div className="rounded-sm border border-line bg-canvas p-4">
            <div className="mb-3 flex items-center justify-between border-b border-line pb-2.5">
              <div>
                <p className="text-[12px] font-semibold text-ink">
                  {brief.creator || brief.title}
                </p>
                <p className="font-mono text-[10px] text-ink-dim">
                  {direction ? direction.name : "Release caption"}
                </p>
              </div>
              <span className="font-mono text-[9px] uppercase tracking-[0.14em] text-ink-dim">
                Draft
              </span>
            </div>

            <div className="mb-3 flex aspect-[4/3] items-end rounded-sm border border-line-strong bg-surface p-3.5"
              style={{
                background:
                  "linear-gradient(155deg, rgba(224,109,59,0.16) 0%, rgba(20,20,18,0.95) 60%, rgba(13,13,12,1) 100%)",
              }}
            >
              <div>
                <p className="font-mono text-[9px] uppercase tracking-[0.16em] text-accent">
                  Visual Frame Placeholder
                </p>
                <p className="mt-1 font-serif text-xl text-ink">{brief.title}</p>
                <p className="mt-0.5 line-clamp-2 text-[11px] text-ink-muted">
                  {releaseKit.thumbnailConcept.lighting}
                </p>
              </div>
            </div>

            <p className="whitespace-pre-line text-[12px] leading-relaxed text-ink">
              {releaseKit.instagramCaption}
            </p>
            <p className="mt-2.5 font-mono text-[10px] leading-relaxed text-accent/85">
              {releaseKit.hashtags.slice(0, 8).join(" ")}
            </p>
          </div>
        </div>
      )}

      {/* Direction Anchor */}
      {direction && (
        <div className="border-t border-line px-4 py-3 text-[11px] text-ink-dim">
          Direction: <span className="text-ink-muted">{direction.name}</span>
          {" · "}
          <span>No fake metrics or analytics shown.</span>
        </div>
      )}
    </div>
  );
}
