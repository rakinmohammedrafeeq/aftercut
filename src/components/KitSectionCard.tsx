"use client";

import React, { useEffect, useRef, useState } from "react";
import {
  Check,
  Copy,
  Loader2,
  Pencil,
  RefreshCw,
  Send,
  Undo2,
  X,
} from "lucide-react";
import { copyToClipboard } from "@/lib/export";
import type { RefinementAction, ReleaseKitSectionKey } from "@/lib/types";

interface KitSectionCardProps {
  sectionKey: ReleaseKitSectionKey;
  code: string;
  title: string;
  subtitle?: string;
  copyText: string;
  isEditing: boolean;
  onToggleEdit: () => void;
  canUndo: boolean;
  onUndo: () => void;
  isRefining: boolean;
  isDisabled?: boolean;
  error: string | null;
  onRefine: (action: RefinementAction, customInstruction?: string) => void;
  availableActions: RefinementAction[];
  children: React.ReactNode;
}

const ACTION_LABELS: Record<RefinementAction, string> = {
  regenerate: "Regenerate",
  shorter: "Shorter",
  engaging: "More engaging",
  cinematic: "More cinematic",
  custom: "Custom",
};

export function KitSectionCard({
  sectionKey,
  code,
  title,
  subtitle,
  copyText,
  isEditing,
  onToggleEdit,
  canUndo,
  onUndo,
  isRefining,
  isDisabled = false,
  error,
  onRefine,
  availableActions,
  children,
}: KitSectionCardProps) {
  const [copied, setCopied] = useState(false);
  const [showCustom, setShowCustom] = useState(false);
  const [customText, setCustomText] = useState("");
  const cardRef = useRef<HTMLElement>(null);

  // Smooth scroll to section when editing starts
  useEffect(() => {
    if (isEditing && cardRef.current) {
      cardRef.current.scrollIntoView({
        behavior: "smooth",
        block: "nearest",
      });
    }
  }, [isEditing]);

  async function handleCopy() {
    const ok = await copyToClipboard(copyText);
    if (ok) {
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    }
  }

  function handleCustomSubmit(e: React.FormEvent) {
    e.preventDefault();
    const trimmed = customText.trim();
    if (!trimmed) return;
    onRefine("custom", trimmed);
    setCustomText("");
    setShowCustom(false);
  }

  return (
    <article
      ref={cardRef}
      id={`section-${sectionKey}`}
      className={`rounded-sm border bg-card transition-all duration-200 ${
        isEditing
          ? "border-accent ring-1 ring-accent/30 shadow-sm"
          : "border-line hover:border-line-strong"
      }`}
    >
      {/* Header */}
      <div className="flex flex-wrap items-start justify-between gap-3 border-b border-line px-5 py-4">
        <div className="min-w-0">
          <div className="flex items-center gap-2">
            <span className="font-mono text-[10px] font-semibold tracking-[0.14em] text-accent">
              {code}
            </span>
            <h3 className="text-[14px] font-semibold text-ink">{title}</h3>
          </div>
          {subtitle && (
            <p className="mt-1 text-[12px] text-ink-dim">{subtitle}</p>
          )}
        </div>

        <div className="flex items-center gap-1.5">
          {canUndo && (
            <button
              type="button"
              onClick={onUndo}
              disabled={isRefining}
              title="Restore previous version"
              className="inline-flex items-center gap-1 rounded-sm border border-line bg-surface px-2.5 py-1.5 text-[11px] text-ink-muted transition-colors hover:border-line-strong hover:text-ink disabled:opacity-50"
            >
              <Undo2 className="h-3 w-3" />
              <span className="hidden sm:inline">Undo</span>
            </button>
          )}

          <button
            type="button"
            onClick={onToggleEdit}
            disabled={isRefining}
            className={`inline-flex items-center gap-1 rounded-sm border px-2.5 py-1.5 text-[11px] font-medium transition-colors disabled:opacity-50 ${
              isEditing
                ? "border-accent bg-accent-soft text-accent"
                : "border-line bg-surface text-ink-muted hover:border-line-strong hover:text-ink"
            }`}
          >
            <Pencil className="h-3 w-3" />
            {isEditing ? "Done" : "Edit"}
          </button>

          <button
            type="button"
            onClick={handleCopy}
            className={`inline-flex items-center gap-1 rounded-sm border px-2.5 py-1.5 text-[11px] font-medium transition-colors ${
              copied
                ? "border-ok/60 bg-ok/15 text-ok"
                : "border-line bg-surface text-ink-muted hover:border-line-strong hover:text-ink"
            }`}
          >
            {copied ? (
              <>
                <Check className="h-3 w-3" />
                Copied
              </>
            ) : (
              <>
                <Copy className="h-3 w-3" />
                Copy
              </>
            )}
          </button>
        </div>
      </div>

      {/* Body */}
      <div className="relative px-5 py-4">
        {isRefining && (
          <div className="mb-3 flex items-center gap-2 rounded-sm border border-accent/30 bg-accent-soft px-3 py-2 text-[12px] text-accent">
            <Loader2 className="h-3.5 w-3.5 animate-spin" />
            Refining this section with Gemini…
          </div>
        )}

        {error && (
          <div
            role="alert"
            className="mb-3 rounded-sm border border-err/40 bg-err/10 px-3 py-2 text-[12px] text-ink"
          >
            <strong className="font-medium text-err">Couldn&apos;t update:</strong>{" "}
            {error} <span className="text-ink-dim">Your previous text was preserved.</span>
          </div>
        )}

        <div className={isRefining ? "opacity-60 transition-opacity" : ""}>
          {children}
        </div>
      </div>

      {/* Refinement Bar */}
      <div className="border-t border-line bg-surface/50 px-5 py-2.5">
        {isDisabled ? (
          <p className="text-[11px] text-ink-dim">
            Refinement disabled. This kit is outdated — rebuild it to enable editing and refinement.
          </p>
        ) : (
          <>
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="mr-1 font-mono text-[9px] uppercase tracking-[0.14em] text-ink-dim">
                Refine:
              </span>
              {availableActions.map((action) => (
                <button
                  key={action}
                  type="button"
                  disabled={isRefining}
                  onClick={() => onRefine(action)}
                  className="inline-flex items-center gap-1 rounded-sm border border-line bg-card px-2 py-1 text-[11px] text-ink-muted transition-colors hover:border-accent/50 hover:text-ink disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {action === "regenerate" && <RefreshCw className="h-2.5 w-2.5" />}
                  {ACTION_LABELS[action]}
                </button>
              ))}
              <button
                type="button"
                disabled={isRefining}
                onClick={() => setShowCustom((v) => !v)}
                className={`inline-flex items-center gap-1 rounded-sm border px-2 py-1 text-[11px] transition-colors disabled:opacity-50 ${
                  showCustom
                    ? "border-accent bg-accent-soft text-accent"
                    : "border-line bg-card text-ink-muted hover:border-accent/50 hover:text-ink"
                }`}
              >
                Custom note
              </button>
            </div>

            {showCustom && (
              <form onSubmit={handleCustomSubmit} className="mt-2.5 flex items-center gap-2">
                <input
                  type="text"
                  value={customText}
                  onChange={(e) => setCustomText(e.target.value)}
                  maxLength={400}
                  placeholder="e.g., Make it feel warmer and reference rain on glass"
                  className="min-w-0 flex-1 rounded-sm border border-line-strong bg-canvas px-3 py-1.5 text-[12px] text-ink placeholder:text-ink-dim/70 focus:border-accent focus:outline-none"
                />
                <button
                  type="submit"
                  disabled={!customText.trim() || isRefining}
                  className="inline-flex items-center gap-1 rounded-sm bg-accent px-3 py-1.5 text-[11px] font-semibold text-canvas transition-colors hover:bg-accent-hover disabled:opacity-50"
                >
                  <Send className="h-3 w-3" />
                  Apply
                </button>
                <button
                  type="button"
                  onClick={() => setShowCustom(false)}
                  aria-label="Cancel custom note"
                  className="rounded-sm p-1.5 text-ink-dim hover:text-ink"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              </form>
            )}
          </>
        )}
      </div>
    </article>
  );
}
