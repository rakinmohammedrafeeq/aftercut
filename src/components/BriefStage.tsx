"use client";

import React, { useState } from "react";
import { ArrowRight, ChevronDown, ChevronUp, Film, Loader2, Music2, PlayCircle } from "lucide-react";
import {
  FILM_GENRES,
  FILM_MOODS,
  LANGUAGES,
  MUSIC_GENRES,
  MUSIC_MOODS,
} from "@/lib/constants";
import { getDemoList, type DemoProject } from "@/lib/demo-data";
import type { ContentType, CreativeBrief } from "@/lib/types";

interface BriefStageProps {
  brief: CreativeBrief;
  onChange: (next: CreativeBrief) => void;
  onSubmit: () => void;
  onLoadExampleBrief: (demo: DemoProject) => void;
  onOpenSampleMode: (demo: DemoProject) => void;
  errors: Partial<Record<keyof CreativeBrief, string>>;
  apiError: string | null;
  isGenerating: boolean;
  hasExistingResults: boolean;
  isOutdated: boolean;
  geminiConfigured: boolean | null;
}

export function BriefStage({
  brief,
  onChange,
  onSubmit,
  onLoadExampleBrief,
  onOpenSampleMode,
  errors,
  apiError,
  isGenerating,
  hasExistingResults,
  isOutdated,
  geminiConfigured,
}: BriefStageProps) {
  const [showMore, setShowMore] = useState(
    Boolean(brief.audience || brief.creator || brief.releaseDate || brief.instructions)
  );
  const [showExamples, setShowExamples] = useState(false);

  const genres = brief.contentType === "film" ? FILM_GENRES : MUSIC_GENRES;
  const moods = brief.contentType === "film" ? FILM_MOODS : MUSIC_MOODS;
  const demos = getDemoList();

  function updateField<K extends keyof CreativeBrief>(key: K, value: CreativeBrief[K]) {
    onChange({ ...brief, [key]: value });
  }

  function handleTypeChange(contentType: ContentType) {
    if (contentType === brief.contentType) return;
    onChange({
      ...brief,
      contentType,
      genre: "",
      mood: "",
    });
  }

  function handleFormSubmit(e: React.FormEvent) {
    e.preventDefault();
    onSubmit();
  }

  return (
    <section className="animate-stage-in mx-auto max-w-[1120px] px-4 py-8 sm:px-6 sm:py-10 lg:px-8">
      <div className="grid gap-10 lg:grid-cols-[1fr_320px] lg:items-start">
        {/* Main Brief Form */}
        <div>
          <div className="mb-8 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-accent">
                Stage 01 · Creative Brief
              </p>
              <h1 className="mt-2 font-serif text-4xl font-normal tracking-[-0.02em] text-ink sm:text-[46px] sm:leading-[1.06]">
                What are we dropping?
              </h1>
              <p className="mt-2 max-w-xl text-[14px] leading-relaxed text-ink-muted">
                Give AfterCut the core idea. We&apos;ll pitch three distinct creative angles before building your full release kit.
              </p>
            </div>

            <button
              type="button"
              onClick={() => setShowExamples((v) => !v)}
              className="inline-flex shrink-0 items-center gap-2 self-start rounded-sm border border-line-strong bg-surface px-3.5 py-2 text-[12px] font-medium text-ink transition-colors hover:border-accent/60 hover:bg-card sm:self-auto"
            >
              <PlayCircle className="h-3.5 w-3.5 text-accent" />
              Try an example
            </button>
          </div>

          {showExamples && (
            <div className="mb-8 grid gap-3 rounded-sm border border-line-strong bg-surface p-4 sm:grid-cols-2">
              <div className="sm:col-span-2 flex items-center justify-between border-b border-line pb-2.5">
                <span className="font-mono text-[10px] uppercase tracking-[0.16em] text-ink-muted">
                  Curated Studio Examples
                </span>
                <span className="text-[11px] text-ink-dim">
                  Sample data is explicitly labelled &amp; never faked as live AI
                </span>
              </div>
              {demos.map((demo) => (
                <div
                  key={demo.key}
                  className="flex flex-col justify-between gap-3 rounded-sm border border-line bg-card p-4"
                >
                  <div>
                    <div className="flex items-center gap-2 text-[11px] font-mono uppercase tracking-[0.12em] text-accent">
                      {demo.brief.contentType === "film" ? (
                        <Film className="h-3.5 w-3.5" />
                      ) : (
                        <Music2 className="h-3.5 w-3.5" />
                      )}
                      {demo.subtitle}
                    </div>
                    <h3 className="mt-1.5 font-serif text-2xl text-ink">{demo.label}</h3>
                    <p className="mt-1 text-[12px] leading-relaxed text-ink-muted line-clamp-2">
                      {demo.brief.concept}
                    </p>
                  </div>
                  <div className="flex flex-wrap gap-2 pt-1">
                    <button
                      type="button"
                      onClick={() => {
                        onLoadExampleBrief(demo);
                        setShowExamples(false);
                      }}
                      className="rounded-sm border border-line-strong bg-surface px-2.5 py-1.5 text-[11px] font-medium text-ink transition-colors hover:border-accent hover:text-accent"
                    >
                      Use brief
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        onOpenSampleMode(demo);
                        setShowExamples(false);
                      }}
                      className="rounded-sm bg-accent-soft px-2.5 py-1.5 text-[11px] font-medium text-accent ring-1 ring-accent/30 transition-colors hover:bg-accent hover:text-canvas"
                    >
                      Open sample kit
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}

          {hasExistingResults && isOutdated && (
            <div
              role="status"
              className="mb-6 rounded-sm border border-warn/40 bg-warn/10 px-4 py-3 text-[13px] text-ink"
            >
              <strong className="font-medium text-warn">Brief updated.</strong>{" "}
              Your previously generated directions and release kit reflect an older version of this brief. Regenerate directions when you&apos;re ready to update them.
            </div>
          )}

          {apiError && (
            <div
              role="alert"
              className="mb-6 rounded-sm border border-err/50 bg-err/10 px-4 py-3 text-[13px] text-ink"
            >
              <strong className="font-medium text-err">Couldn&apos;t generate directions:</strong>{" "}
              {apiError}
            </div>
          )}

          <form onSubmit={handleFormSubmit} noValidate className="space-y-6">
            {/* Content Type Toggle */}
            <fieldset>
              <legend className="mb-2.5 font-mono text-[10px] uppercase tracking-[0.16em] text-ink-muted">
                Release Format
              </legend>
              <div className="grid grid-cols-2 gap-3 sm:max-w-sm">
                {(
                  [
                    { value: "film", label: "Short film", icon: Film },
                    { value: "music", label: "Music", icon: Music2 },
                  ] as const
                ).map(({ value, label, icon: Icon }) => {
                  const selected = brief.contentType === value;
                  return (
                    <button
                      key={value}
                      type="button"
                      onClick={() => handleTypeChange(value)}
                      aria-pressed={selected}
                      className={`flex items-center justify-center gap-2 rounded-sm border px-4 py-3 text-[13px] font-medium transition-colors ${
                        selected
                          ? "border-accent bg-accent-soft text-ink"
                          : "border-line bg-surface text-ink-muted hover:border-line-strong hover:text-ink"
                      }`}
                    >
                      <Icon className={`h-4 w-4 ${selected ? "text-accent" : "text-ink-dim"}`} />
                      {label}
                    </button>
                  );
                })}
              </div>
            </fieldset>

            {/* Working Title */}
            <div>
              <div className="mb-2 flex items-baseline justify-between">
                <label
                  htmlFor="brief-title"
                  className="font-mono text-[10px] uppercase tracking-[0.16em] text-ink-muted"
                >
                  Working Title / Topic <span className="text-accent">*</span>
                </label>
                <span className="font-mono text-[10px] text-ink-dim">
                  {brief.title.length}/120
                </span>
              </div>
              <input
                id="brief-title"
                type="text"
                required
                maxLength={120}
                value={brief.title}
                onChange={(e) => updateField("title", e.target.value)}
                placeholder={
                  brief.contentType === "film"
                    ? "e.g., Frequency 404"
                    : "e.g., Midnight Letters"
                }
                aria-invalid={Boolean(errors.title)}
                aria-describedby={errors.title ? "brief-title-error" : undefined}
                className={`w-full rounded-sm border bg-card px-4 py-3 text-[15px] text-ink placeholder:text-ink-dim/70 transition-colors focus:border-accent focus:outline-none ${
                  errors.title ? "border-err" : "border-line-strong"
                }`}
              />
              {errors.title && (
                <p id="brief-title-error" className="mt-1.5 text-[12px] text-err">
                  {errors.title}
                </p>
              )}
            </div>

            {/* Concept / Synopsis / Lyrics Excerpt */}
            <div>
              <div className="mb-2 flex items-baseline justify-between">
                <label
                  htmlFor="brief-concept"
                  className="font-mono text-[10px] uppercase tracking-[0.16em] text-ink-muted"
                >
                  {brief.contentType === "film"
                    ? "Synopsis / Storyline"
                    : "Concept / Lyrics Excerpt"}{" "}
                  <span className="text-accent">*</span>
                </label>
                <span className="font-mono text-[10px] text-ink-dim">
                  {brief.concept.length}/2000
                </span>
              </div>
              <textarea
                id="brief-concept"
                required
                rows={4}
                maxLength={2000}
                value={brief.concept}
                onChange={(e) => updateField("concept", e.target.value)}
                placeholder={
                  brief.contentType === "film"
                    ? "What happens, where is it set, and what makes it linger?"
                    : "What is the song about? Paste a verse or core emotion if you have one."
                }
                aria-invalid={Boolean(errors.concept)}
                aria-describedby={errors.concept ? "brief-concept-error" : undefined}
                className={`w-full resize-y rounded-sm border bg-card px-4 py-3 text-[14px] leading-relaxed text-ink placeholder:text-ink-dim/70 transition-colors focus:border-accent focus:outline-none ${
                  errors.concept ? "border-err" : "border-line-strong"
                }`}
              />
              {errors.concept && (
                <p id="brief-concept-error" className="mt-1.5 text-[12px] text-err">
                  {errors.concept}
                </p>
              )}
            </div>

            {/* Genre & Mood */}
            <div className="grid gap-6 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="brief-genre"
                  className="mb-2 block font-mono text-[10px] uppercase tracking-[0.16em] text-ink-muted"
                >
                  Genre <span className="text-ink-dim">(optional)</span>
                </label>
                <input
                  id="brief-genre"
                  type="text"
                  maxLength={80}
                  value={brief.genre}
                  onChange={(e) => updateField("genre", e.target.value)}
                  placeholder="Type a custom genre or pick below"
                  className="w-full rounded-sm border border-line bg-card px-3.5 py-2.5 text-[13px] text-ink placeholder:text-ink-dim/70 focus:border-accent focus:outline-none"
                />
                <div className="mt-2 flex flex-wrap gap-1.5">
                  {genres.slice(0, 6).map((g) => (
                    <button
                      key={g}
                      type="button"
                      onClick={() => updateField("genre", g)}
                      className={`rounded-sm border px-2 py-0.5 text-[11px] transition-colors ${
                        brief.genre === g
                          ? "border-accent bg-accent-soft text-accent"
                          : "border-line bg-surface text-ink-muted hover:border-line-strong hover:text-ink"
                      }`}
                    >
                      {g}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label
                  htmlFor="brief-mood"
                  className="mb-2 block font-mono text-[10px] uppercase tracking-[0.16em] text-ink-muted"
                >
                  Mood / Tone <span className="text-ink-dim">(optional)</span>
                </label>
                <input
                  id="brief-mood"
                  type="text"
                  maxLength={120}
                  value={brief.mood}
                  onChange={(e) => updateField("mood", e.target.value)}
                  placeholder="Type a mood or pick below"
                  className="w-full rounded-sm border border-line bg-card px-3.5 py-2.5 text-[13px] text-ink placeholder:text-ink-dim/70 focus:border-accent focus:outline-none"
                />
                <div className="mt-2 flex flex-wrap gap-1.5">
                  {moods.slice(0, 5).map((m) => (
                    <button
                      key={m}
                      type="button"
                      onClick={() => updateField("mood", m)}
                      className={`rounded-sm border px-2 py-0.5 text-[11px] transition-colors ${
                        brief.mood === m
                          ? "border-accent bg-accent-soft text-accent"
                          : "border-line bg-surface text-ink-muted hover:border-line-strong hover:text-ink"
                      }`}
                    >
                      {m}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Collapsible Optional Details */}
            <div className="rounded-sm border border-line bg-surface/60">
              <button
                type="button"
                onClick={() => setShowMore((v) => !v)}
                aria-expanded={showMore}
                className="flex w-full items-center justify-between px-4 py-3 text-left text-[12px] font-medium text-ink-muted transition-colors hover:text-ink"
              >
                <span className="font-mono text-[10px] uppercase tracking-[0.16em]">
                  Optional Studio Details (Audience, Credits, Language)
                </span>
                {showMore ? (
                  <ChevronUp className="h-4 w-4 text-ink-dim" />
                ) : (
                  <ChevronDown className="h-4 w-4 text-ink-dim" />
                )}
              </button>

              {showMore && (
                <div className="grid gap-5 border-t border-line p-4 sm:grid-cols-2">
                  <div>
                    <label
                      htmlFor="brief-audience"
                      className="mb-1.5 block font-mono text-[10px] uppercase tracking-[0.14em] text-ink-muted"
                    >
                      Target Audience
                    </label>
                    <input
                      id="brief-audience"
                      type="text"
                      maxLength={160}
                      value={brief.audience}
                      onChange={(e) => updateField("audience", e.target.value)}
                      placeholder="Who should this reach first?"
                      className="w-full rounded-sm border border-line bg-card px-3 py-2 text-[13px] text-ink placeholder:text-ink-dim/70 focus:border-accent focus:outline-none"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="brief-language"
                      className="mb-1.5 block font-mono text-[10px] uppercase tracking-[0.14em] text-ink-muted"
                    >
                      Output Language
                    </label>
                    <select
                      id="brief-language"
                      value={brief.language}
                      onChange={(e) => updateField("language", e.target.value)}
                      className="w-full rounded-sm border border-line bg-card px-3 py-2 text-[13px] text-ink focus:border-accent focus:outline-none"
                    >
                      {LANGUAGES.map((lang) => (
                        <option key={lang} value={lang}>
                          {lang}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label
                      htmlFor="brief-creator"
                      className="mb-1.5 block font-mono text-[10px] uppercase tracking-[0.14em] text-ink-muted"
                    >
                      {brief.contentType === "film" ? "Director / Studio" : "Artist / Band"}
                    </label>
                    <input
                      id="brief-creator"
                      type="text"
                      maxLength={120}
                      value={brief.creator}
                      onChange={(e) => updateField("creator", e.target.value)}
                      placeholder="Leave blank if you don't want credits listed"
                      className="w-full rounded-sm border border-line bg-card px-3 py-2 text-[13px] text-ink placeholder:text-ink-dim/70 focus:border-accent focus:outline-none"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="brief-date"
                      className="mb-1.5 block font-mono text-[10px] uppercase tracking-[0.14em] text-ink-muted"
                    >
                      Release Date
                    </label>
                    <input
                      id="brief-date"
                      type="text"
                      maxLength={60}
                      value={brief.releaseDate}
                      onChange={(e) => updateField("releaseDate", e.target.value)}
                      placeholder="e.g., 14 March or Coming soon"
                      className="w-full rounded-sm border border-line bg-card px-3 py-2 text-[13px] text-ink placeholder:text-ink-dim/70 focus:border-accent focus:outline-none"
                    />
                  </div>

                  <div className="sm:col-span-2">
                    <label
                      htmlFor="brief-instructions"
                      className="mb-1.5 block font-mono text-[10px] uppercase tracking-[0.14em] text-ink-muted"
                    >
                      Additional Creative Notes
                    </label>
                    <textarea
                      id="brief-instructions"
                      rows={2}
                      maxLength={600}
                      value={brief.instructions}
                      onChange={(e) => updateField("instructions", e.target.value)}
                      placeholder="Words to avoid, visual references, or tone guardrails..."
                      className="w-full resize-y rounded-sm border border-line bg-card px-3 py-2 text-[13px] text-ink placeholder:text-ink-dim/70 focus:border-accent focus:outline-none"
                    />
                  </div>
                </div>
              )}
            </div>

            {/* Submit */}
            <div className="flex flex-col gap-3 pt-2 sm:flex-row sm:items-center sm:justify-between">
              <p className="text-[12px] text-ink-dim">
                Drafts save locally on this device only. No API keys are stored in the browser.
              </p>
              <button
                type="submit"
                disabled={isGenerating}
                className="inline-flex items-center justify-center gap-2.5 rounded-sm bg-accent px-6 py-3 text-[13px] font-semibold text-canvas transition-colors hover:bg-accent-hover disabled:cursor-not-allowed disabled:opacity-60"
              >
                {isGenerating ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Developing 3 angles…
                  </>
                ) : (
                  <>
                    Find your angle
                    <ArrowRight className="h-4 w-4" />
                  </>
                )}
              </button>
            </div>
          </form>
        </div>

        {/* Right: Restrained Editorial Studio Guide */}
        <aside className="rounded-sm border border-line bg-surface p-6 lg:sticky lg:top-24">
          <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-accent">
            How AfterCut Works
          </p>
          <ol className="mt-5 space-y-5 border-l border-line-strong pl-4">
            <li>
              <p className="font-mono text-[10px] text-ink-dim">01</p>
              <p className="mt-0.5 text-[13px] font-medium text-ink">Brief the piece</p>
              <p className="mt-1 text-[12px] leading-relaxed text-ink-muted">
                Share a film synopsis or song concept. Verified credits stay strictly as written.
              </p>
            </li>
            <li>
              <p className="font-mono text-[10px] text-ink-dim">02</p>
              <p className="mt-0.5 text-[13px] font-medium text-ink">Compare 3 directions</p>
              <p className="mt-1 text-[12px] leading-relaxed text-ink-muted">
                Choose the strategic angle, tone, and visual identity before writing a single line of release copy.
              </p>
            </li>
            <li>
              <p className="font-mono text-[10px] text-ink-dim">03</p>
              <p className="mt-0.5 text-[13px] font-medium text-ink">Edit, preview &amp; export</p>
              <p className="mt-1 text-[12px] leading-relaxed text-ink-muted">
                Refine individual sections with Gemini or by hand, then export Markdown, Text, or JSON.
              </p>
            </li>
          </ol>

          <div className="mt-6 border-t border-line pt-5">
            <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-ink-dim">
              Explore Instantly
            </p>
            <p className="mt-1.5 text-[12px] leading-relaxed text-ink-muted">
              {geminiConfigured === false
                ? "No Gemini API key detected on the server. Open a curated sample kit to explore every editing and export workflow."
                : "Want to inspect a complete campaign first? Open one of the curated sample projects."}
            </p>
            <div className="mt-3 flex flex-col gap-2">
              {demos.map((demo) => (
                <button
                  key={demo.key}
                  type="button"
                  onClick={() => onOpenSampleMode(demo)}
                  className="flex items-center justify-between rounded-sm border border-line bg-card px-3 py-2 text-left text-[12px] text-ink transition-colors hover:border-accent/60 hover:bg-card-hover"
                >
                  <span>
                    <span className="font-medium">{demo.label}</span>
                    <span className="ml-2 text-[11px] text-ink-dim">{demo.subtitle}</span>
                  </span>
                  <ArrowRight className="h-3.5 w-3.5 shrink-0 text-accent" />
                </button>
              ))}
            </div>
          </div>
        </aside>
      </div>
    </section>
  );
}
