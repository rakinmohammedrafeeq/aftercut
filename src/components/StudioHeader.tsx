"use client";

import React from "react";
import { Plus, RotateCcw, Download } from "lucide-react";
import { BrandLogo } from "./BrandMark";
import type { GeminiConnectionState, WorkspaceStage } from "@/lib/types";

interface StudioHeaderProps {
  projectName: string;
  onProjectNameChange: (name: string) => void;
  stage: WorkspaceStage;
  onStageChange: (stage: WorkspaceStage) => void;
  canOpenDirections: boolean;
  canOpenKit: boolean;
  geminiState: GeminiConnectionState;
  isDemo: boolean;
  isBusy: boolean;
  onNewProject: () => void;
  onResetProject: () => void;
  onOpenExportMenu?: () => void;
  hasKit: boolean;
}

const CONNECTION_META: Record<
  GeminiConnectionState,
  { label: string; title: string; dotClass: string }
> = {
  checking: {
    label: "Checking config",
    title: "Checking whether Gemini credentials are configured on the server.",
    dotClass: "bg-ink-dim",
  },
  configured: {
    label: "Gemini configured",
    title: "Gemini credentials are configured on the server. Live availability is confirmed on your first request.",
    dotClass: "bg-ok/80",
  },
  connected: {
    label: "Connected",
    title: "Gemini responded successfully in this session.",
    dotClass: "bg-ok",
  },
  unavailable: {
    label: "Temporarily unavailable",
    title: "The most recent Gemini request failed or timed out. Your draft is safe — try again shortly.",
    dotClass: "bg-warn",
  },
  quota_reached: {
    label: "Quota reached",
    title: "Gemini rate limit or quota was reached on the most recent request.",
    dotClass: "bg-err",
  },
  config_required: {
    label: "Config required",
    title: "GEMINI_API_KEY is missing, invalid, or the configured model is unavailable on the server.",
    dotClass: "bg-err",
  },
};

const STAGES: { key: WorkspaceStage; index: string; label: string }[] = [
  { key: "brief", index: "01", label: "Creative Brief" },
  { key: "directions", index: "02", label: "Direction" },
  { key: "kit", index: "03", label: "Release Kit" },
];

export function StudioHeader({
  projectName,
  onProjectNameChange,
  stage,
  onStageChange,
  canOpenDirections,
  canOpenKit,
  geminiState,
  isDemo,
  isBusy,
  onNewProject,
  onResetProject,
  onOpenExportMenu,
  hasKit,
}: StudioHeaderProps) {
  const statusMeta = CONNECTION_META[geminiState];
  return (
    <header className="sticky top-0 z-30 border-b border-line bg-canvas/92 backdrop-blur-md">
      <div className="mx-auto flex max-w-[1440px] flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6 lg:px-8">
        {/* Left: Brand + editable project title */}
        <div className="flex min-w-0 items-center gap-3 sm:gap-5">
          <button
            type="button"
            onClick={() => onStageChange("brief")}
            className="shrink-0 rounded-sm focus-visible:outline-accent"
            aria-label="AfterCut home"
          >
            <BrandLogo showTagline />
          </button>

          <div className="hidden h-5 w-px bg-line sm:block" aria-hidden="true" />

          <div className="hidden min-w-0 flex-col sm:flex">
            <label htmlFor="studio-project-name" className="sr-only">
              Project name
            </label>
            <input
              id="studio-project-name"
              type="text"
              value={projectName}
              onChange={(e) => onProjectNameChange(e.target.value)}
              placeholder="Untitled Release"
              maxLength={80}
              className="w-44 truncate rounded-sm bg-transparent px-1.5 py-0.5 text-[13px] font-medium text-ink placeholder:text-ink-dim hover:bg-surface focus:bg-surface focus:outline-none focus:ring-1 focus:ring-accent lg:w-56"
            />
          </div>
        </div>

        {/* Center: Workflow stage navigation */}
        <nav
          aria-label="Workspace stages"
          className="order-3 flex w-full items-center justify-center gap-1 border-t border-line pt-2.5 md:order-2 md:w-auto md:border-t-0 md:pt-0"
        >
          {STAGES.map((item, idx) => {
            const isActive = stage === item.key;
            const disabled =
              (item.key === "directions" && !canOpenDirections) ||
              (item.key === "kit" && !canOpenKit);

            return (
              <React.Fragment key={item.key}>
                <button
                  type="button"
                  disabled={disabled}
                  onClick={() => onStageChange(item.key)}
                  aria-current={isActive ? "step" : undefined}
                  className={`group inline-flex items-center gap-2 rounded-sm px-2.5 py-1.5 text-[12px] font-medium transition-colors sm:px-3 ${
                    isActive
                      ? "bg-card text-ink ring-1 ring-line-strong"
                      : disabled
                      ? "cursor-not-allowed text-ink-dim/50"
                      : "text-ink-muted hover:bg-surface hover:text-ink"
                  }`}
                >
                  <span
                    className={`font-mono text-[10px] ${
                      isActive ? "text-accent" : "text-ink-dim"
                    }`}
                  >
                    {item.index}
                  </span>
                  <span className="whitespace-nowrap">{item.label}</span>
                </button>
                {idx < STAGES.length - 1 && (
                  <span className="h-px w-3 bg-line-strong sm:w-5" aria-hidden="true" />
                )}
              </React.Fragment>
            );
          })}
        </nav>

        {/* Right: Status & actions */}
        <div className="order-2 flex items-center gap-2 md:order-3">
          <div
            className="hidden items-center gap-1.5 rounded-sm border border-line bg-surface px-2.5 py-1 font-mono text-[10px] uppercase tracking-[0.08em] text-ink-muted lg:inline-flex"
            title={
              isDemo
                ? "Exploring curated sample data — live Gemini generation is available when you submit a brief."
                : statusMeta.title
            }
          >
            <span
              className={`h-1.5 w-1.5 rounded-full ${
                isBusy
                  ? "animate-pulse bg-accent"
                  : isDemo
                  ? "bg-warn"
                  : statusMeta.dotClass
              }`}
              aria-hidden="true"
            />
            {isBusy ? "Generating" : isDemo ? "Sample Mode" : statusMeta.label}
          </div>

          {hasKit && onOpenExportMenu && (
            <button
              type="button"
              onClick={onOpenExportMenu}
              className="inline-flex items-center gap-1.5 rounded-sm border border-line-strong bg-card px-2.5 py-1.5 text-[12px] font-medium text-ink transition-colors hover:border-accent hover:text-accent sm:hidden"
              aria-label="Jump to export options"
            >
              <Download className="h-3.5 w-3.5" />
            </button>
          )}

          <button
            type="button"
            onClick={onResetProject}
            className="inline-flex items-center gap-1.5 rounded-sm border border-line px-2.5 py-1.5 text-[12px] text-ink-muted transition-colors hover:border-line-strong hover:bg-surface hover:text-ink"
            title="Clear current draft"
            aria-label="Clear current draft"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            <span className="hidden xl:inline">Clear</span>
          </button>

          <button
            type="button"
            onClick={onNewProject}
            className="inline-flex items-center gap-1.5 rounded-sm border border-line-strong bg-surface px-2.5 py-1.5 text-[12px] font-medium text-ink transition-colors hover:border-accent/60 hover:bg-card"
          >
            <Plus className="h-3.5 w-3.5 text-accent" />
            <span>New</span>
          </button>
        </div>
      </div>
    </header>
  );
}
