# AfterCut — AI Release Studio

> **One idea. A complete release campaign.**

AfterCut is a focused AI release studio built for independent film and music teams. Instead of jumping straight from a prompt to generic titles and hashtags, AfterCut asks you to **compare three distinct creative marketing directions first** — then generates, refines, previews, and exports a complete, consistent release kit anchored to the direction you choose.

Built for **The Moon Devs — Idea Machine** hiring challenge.

---

## Why AfterCut?

Most AI title generators produce one-off, disconnected copy. Real film and music teams spend repetitive hours making sure YouTube titles, descriptions, hashtags, Instagram captions, teaser concepts, and thumbnail direction all feel like they belong to the same release.

AfterCut solves that with a three-stage studio workflow:

1. **01 · Creative Brief** — Enter a short film synopsis or song concept, plus optional genre, mood, audience, language, verified credits, and release date.
2. **02 · Creative Direction** — Gemini generates **three meaningfully different campaign strategies** tailored to your piece (hook, tone, visual direction, thumbnail concept, sample title). Pick the angle that fits.
3. **03 · Release Kit** — Generate a complete 8-section release kit aligned to that direction:
   - **A. YouTube Titles** (5 options, live 100-char limit counter, click to select)
   - **B. YouTube Description** (hook, overview, CTA, verified credits only — no fabricated claims)
   - **C. Hashtags** (8–12 unique `#tags`, deduplicated)
   - **D. Instagram Caption**
   - **E. Short-Form Video Concept** (text-based 15–30s promo plan)
   - **F. Thumbnail Concept** (subject, composition, lighting, palette, text overlay)
   - **G. Thumbnail AI Image Prompt** (ready-to-paste text prompt)
   - **H. Pinned YouTube Comment**

Every section supports **manual editing**, **one-click copy**, **per-section AI refinement** (`Regenerate`, `Shorter`, `More engaging`, `More cinematic`, or a custom note), and **undo** for the previous version. The sticky **Live Preview** updates instantly as you edit or switch titles.

**Export & Quality Controls:**
- Export complete kits to **Markdown (`.md`)**, **Plain Text (`.txt`)**, or **JSON (`.json`)**
- **Smart validation:** Copy/export disabled for outdated kits or invalid titles
- **Factual accuracy:** Gemini generations are validated server-side; unsupported claims trigger retry, then rejection if validation fails
- **Context tracking:** Direction fingerprints detect when kits become stale

---

## Screenshots

### Stage 01 — Creative Brief
![Creative Brief Stage](./docs/screenshots/01-brief-stage.png)
*Enter your project concept, genre, mood, and optional studio details*

### Stage 02 — Creative Directions
![Creative Directions Stage](./docs/screenshots/02-directions-stage.png)
*Compare three AI-generated marketing angles with sample titles, tone, and visual direction*

### Stage 03 — Release Kit Editor
![Release Kit Editor](./docs/screenshots/03-kit-stage.png)
*Edit, refine, and export your complete release campaign with live preview*

### Demo Mode
![Demo Mode](./docs/screenshots/04-demo-mode.png)
*Explore curated sample projects (Frequency 404, Midnight Letters) without an API key*

---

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

- **No database, no auth, no heavy orchestration frameworks.**
- **Server-side Gemini calls only.** `GEMINI_API_KEY` is never exposed to the client or stored in `localStorage`.
- **Untrusted input isolation.** Creative briefs are wrapped in explicit delimiters and system rules forbid inventing credits, streaming links, awards, release dates, or fake analytics.

---

## Tech Stack

- **Next.js 15** (App Router) & **React 19**
- **TypeScript**
- **Tailwind CSS v4**
- **Google Gemini API** via official `@google/genai` SDK (default: `gemini-3.5-flash-lite`, configurable via `GEMINI_MODEL`)
- **Zod** for request and structured response validation
- **Lucide React** for UI icons
- **Vitest** for unit and mocked API route tests
- **localStorage** for client-side draft persistence

---

## Getting Started

### 1. Install dependencies

```bash
npm install
```

### 2. Configure environment variables

Copy `.env.example` to `.env.local` and add your Gemini API key:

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

### 4. Verify & test

```bash
npm run typecheck
npm run test
npm run lint
npm run build
```

---

## Demo Mode

No API key configured (or just exploring)? Click **Try an example** or pick a project in **Explore Instantly** to open curated sample data for:

- **Frequency 404** — Short film (Science fiction thriller)
- **Midnight Letters** — Music (Indie pop)

Sample Mode is explicitly labelled as curated sample data and never silently substitutes for failed live Gemini requests.

---

## Security & Privacy Notes

- `GEMINI_API_KEY` is read strictly on the server inside API routes.
- All user briefs and refinement notes are validated with Zod (length limits and shape checks) before reaching Gemini.
- A lightweight in-memory request limiter is included for local/single-instance protection. In serverless deployments (e.g., Vercel), global usage protection relies on your Gemini project's quota and rate-limit controls.
- Drafts are saved locally in your browser only — no server-side database is used.

---

## Quality Assurance & Production Improvements

This production build includes comprehensive quality improvements based on independent review:

**Content Validation & Safety:**
- ✅ Server-side factual validation rejects fabricated credits, release dates, and streaming links
- ✅ Bounded retry logic (1 retry + rejection) prevents invalid content from reaching users
- ✅ Pattern-based detection for unsupported claims in descriptions and captions
- ✅ Explicit "NEVER fabricate" rules in system instructions

**Smart Context Tracking:**
- ✅ Direction fingerprints detect when brief/direction content changes
- ✅ Outdated kit warnings prevent mismatched exports
- ✅ Copy, export, and refinement disabled for stale kits

**Title Validation:**
- ✅ YouTube title length enforced consistently (100 chars) across schemas, generation, and UI
- ✅ Empty/invalid titles (< 3 chars) block export with clear error messages
- ✅ Shared constants prevent hardcoded value drift

**UX Polish:**
- ✅ Smooth scroll-to-section when editing kit components
- ✅ Visual highlight (accent border + ring) for active sections
- ✅ Sample titles repositioned higher in direction cards for easier comparison
- ✅ Clearer validation messages ("Your concept needs at least 15 characters. Try adding more context...")

**Testing & Code Quality:**
- ✅ 32/32 tests passing (content validation, schemas, API routes, export)
- ✅ Zero lint warnings
- ✅ TypeScript strict mode with no type errors
- ✅ Production build verified on Vercel

---

## Limitations & Future Improvements

**Current limitations:**
- Single active local draft per browser (no cloud sync or team sharing yet).
- Short-form video concept and thumbnail prompt are text blueprints, not generated media files.
- Rate limiting in API routes is best-effort per instance rather than distributed.

**What I would add next:**
- Multiple saved local projects with rename/delete and a lightweight project switcher.
- Direct image thumbnail generation from the Thumbnail AI Prompt using an image model.
- Team share links (read-only release kit snapshots) for director/artist review sign-off.
- Optional distributed rate limiting (e.g., Upstash Redis) for high-traffic public use.

---

## Assignment Links

- **Live Deployment:** [https://aftercut-studio.vercel.app](https://aftercut-studio.vercel.app)
- **GitHub Repository:** [https://github.com/rakinmohammedrafeeq/aftercut](https://github.com/rakinmohammedrafeeq/aftercut)
