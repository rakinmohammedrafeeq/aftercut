<p align="center">
  <img src="src/app/icon.svg" alt="AfterCut logo" width="56" height="56" />
</p>

<h1 align="center">AfterCut</h1>

<p align="center"><strong>One idea. A complete release campaign.</strong></p>

<p align="center">
  <a href="https://aftercut-studio.vercel.app">Live Application</a> ·
  <a href="https://youtu.be/nQkKfLZzZKg">Watch Demo (1:16)</a> ·
  <a href="https://github.com/rakinmohammedrafeeq/aftercut">GitHub Repository</a>
</p>

---

## Overview

AfterCut is an AI-powered creative release studio for independent filmmakers and musicians. Instead of jumping straight from a prompt to disconnected titles and hashtags, AfterCut guides creators through **comparing three distinct creative marketing directions first** — then generates, refines, previews, and exports a complete release kit anchored to the direction they choose.

## Product Screenshots

### 01 · Creative Brief
![AfterCut Creative Brief stage](docs/screenshots/01-brief-stage.png)

### 02 · Creative Direction
![AfterCut Creative Direction stage](docs/screenshots/02-directions-stage.png)

### 03 · Release Kit & Live Preview
![AfterCut Release Kit stage](docs/screenshots/03-kit-stage.png)

## Core Workflow

1. **Creative Brief** — Enter a short film synopsis or song concept along with optional genre, mood, audience, language, verified credits, and release date.
2. **Creative Direction** — Gemini generates three meaningfully different campaign strategies (hook, tone, visual direction, thumbnail concept, and sample title) tailored to the release.
3. **Release Kit** — Generate and edit eight aligned sections:
   - **YouTube Titles** (5 options, live 100-character validation, click to select)
   - **YouTube Description** (hook, overview, CTA, verified credits only)
   - **Hashtags** (8–12 unique deduplicated tags)
   - **Instagram Caption**
   - **Short-Form Video Concept** (text-based 15–30 second promotional plan)
   - **Thumbnail Concept** (subject, composition, lighting, palette, optional text overlay)
   - **Thumbnail AI Image Prompt** (ready-to-paste image-generation prompt)
   - **Pinned YouTube Comment**

## Key Features

- **Per-section editing & refinement** — Edit any section manually, copy in one click, refine with Gemini (`Regenerate`, `Shorter`, `More engaging`, `More cinematic`, or a custom note), and undo the previous version.
- **Live Release Preview** — Sticky Video and Caption previews sync immediately as you edit copy or change your selected YouTube title.
- **Complete Title Validation** — Shared rules enforce the 3–100 character publishing range across every title in the kit before copying or exporting.
- **Release Context Protection** — Direction snapshots and fingerprints detect stale kits when the brief or selected direction changes, preserving original generation metadata and blocking stale exports or AI refinements.
- **Factual Grounding** — System rules and server-side validation prevent fabricated credits, release dates, streaming platforms, or promotional links.
- **Bounded Error Recovery** — Transient Gemini high-demand (`503`) responses retry with exponential backoff while preserving drafts and distinguishing configuration, quota, model, and availability errors.
- **Multi-format Exports** — Export complete release kits as **Markdown (`.md`)**, **Plain Text (`.txt`)**, or **JSON (`.json`)**.
- **Explicit Sample Mode** — Curated sample projects let visitors explore the full workflow without an API key and never silently replace failed live requests.

## Architecture

```mermaid
flowchart LR
    U["Browser Studio UI (Next.js App Router)"] -->|localStorage draft| LS[("Local Draft Storage")]
    U -->|POST /api/directions| D["Directions Route (Zod)"]
    U -->|POST /api/release-kit| K["Release Kit Route (Zod)"]
    U -->|POST /api/refine| R["Refine Section Route (Zod)"]
    U -->|GET /api/status| S["Status Route"]
    D --> G["Server Gemini Client (@google/genai)"]
    K --> G
    R --> G
    G -->|Structured JSON + Schema| M["Gemini API (gemini-3.5-flash-lite)"]
```

- Server-side Gemini calls only; `GEMINI_API_KEY` is never exposed to the client or stored in `localStorage`.
- No database or authentication required; drafts persist locally in the browser.
- Untrusted brief inputs are isolated in explicit XML-style delimiters.

## Tech Stack

- **Next.js 15** (App Router) & **React 19**
- **TypeScript** (strict mode)
- **Tailwind CSS v4**
- **Google Gemini API** via `@google/genai` (default: `gemini-3.5-flash-lite`, configurable via `GEMINI_MODEL`)
- **Zod** for request and structured response validation
- **Lucide React** for icons
- **Vitest** for unit and mocked API route tests
- **Browser `localStorage`** for draft persistence

## Getting Started

### 1. Install dependencies

```bash
npm install
```

### 2. Configure environment variables

Copy `.env.example` to `.env.local` and set your Gemini API key:

```bash
cp .env.example .env.local
```

```env
GEMINI_API_KEY=your_gemini_api_key_here
GEMINI_MODEL=gemini-3.5-flash-lite
```

### 3. Run locally

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

### 4. Running checks

```bash
npm run typecheck
npm run test
npm run lint
npm run build
```

Current automated suite: **41 passing tests** across schemas, factual validation, export constraints, and API route error handling, with zero TypeScript or ESLint errors.

## Demo Mode

Open **Try an example** or **Explore Instantly** to inspect curated sample projects:

- **Frequency 404** — Short film (Science fiction thriller)
- **Midnight Letters** — Music (Indie pop)

Sample Mode is always explicitly labelled.

## Limitations & Future Improvements

**Current limitations**
- Single active local draft per browser (no cloud sync or multi-user collaboration).
- Short-form video concept and thumbnail prompt are text blueprints, not rendered media files.
- API rate limiting is best-effort per serverless instance; global quota protection relies on Gemini project limits.

**Potential next steps**
- Multi-project local library with switching, renaming, and deletion.
- Direct thumbnail image generation from the Thumbnail AI Prompt.
- Read-only share links for director/artist review sign-off.
- Distributed rate limiting for high-traffic public deployments.

## Project Links

- **Live Deployment:** [https://aftercut-studio.vercel.app](https://aftercut-studio.vercel.app)
- **GitHub Repository:** [https://github.com/rakinmohammedrafeeq/aftercut](https://github.com/rakinmohammedrafeeq/aftercut)
