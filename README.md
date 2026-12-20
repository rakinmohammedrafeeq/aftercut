<p align="center">
  <img src="src/app/icon.svg" alt="AfterCut logo" width="56" height="56" />
</p>

<h1 align="center">AfterCut</h1>

<p align="center"><strong>One idea. A complete release campaign.</strong></p>

<p align="center">
  <a href="https://aftercut-studio.vercel.app">Live Application</a> ·
  <a href="https://youtu.be/nQkKfLZzZKg">Watch Demo (1:16)</a> ·
  <a href="https://github.com/rakinmohammedrafeeq/aftercut/releases/tag/v1.0.0">Release v1.0.0</a>
</p>

AfterCut helps filmmakers and musicians decide how to pitch a release. Give it a short synopsis or song idea, compare three creative directions, then turn your choice into editable copy for YouTube and Instagram.

**Try it without a key.** Open [AfterCut](https://aftercut-studio.vercel.app) and choose **Frequency 404** (film) or **Midnight Letters** (music) under **Explore Instantly**. These projects use curated sample data.

## Contents

| Explore the product | Understand the code | Run and maintain |
| --- | --- | --- |
| [Workflow](#workflow) | [Architecture](#architecture) | [Getting started](#getting-started) |
| [Screenshots](#screenshots) | [API reference](#api-reference) | [Testing](#testing) |
| [Release kit](#release-kit) | [Generation checks](#generation-checks) | [Deployment](#deployment) |
| [Editing and exports](#editing-and-exports) | [Draft safety](#draft-safety) | [Troubleshooting](#troubleshooting) |
| [Roadmap](#roadmap) | [Project structure](#project-structure) | [Author](#author) |

<!--
## Workflow

In the [walkthrough](https://youtu.be/nQkKfLZzZKg), a Bengaluru bus conductor finds a ticket in his own name, dated tomorrow. Which part of that story would make someone click?

| Direction | What leads the pitch | Sample title |
| --- | --- | --- |
| The Midnight Mystery | The unexplained ticket | Last Stop, Indiranagar — A Midnight Mystery Short Film |
| The Nocturnal Routine | A familiar job turning strange | The Last Bus Home Might Not Be Real |
| The Existential Route | A choice between fate and free will | Last Stop, Indiranagar — When Tomorrow Arrives Early |

The demo follows **The Nocturnal Routine**. The idea of an endless shift carries through to the selected title, *Some Shifts Never End*, and the thumbnail concept of a conductor holding a ticket against a rain-streaked window.

```mermaid
flowchart LR
    A[Creative brief] --&gt; B[Compare three pitches]
    B --&gt; C[Choose one angle]
    C --&gt; D[Build release kit]
    D --&gt; E[Edit and preview]
    E --&gt; F[Export]
    E --&gt;|Refine one section| E
```
-->

## Workflow

AfterCut transforms a creative brief into a complete, editable release campaign.

1. **Create a brief** — Enter a film or music concept, genre and mood.
2. **Compare directions** — Explore three distinct creative strategies.
3. **Select a direction** — Choose the approach that best fits your release.
4. **Generate a release kit** — Create platform-specific promotional content.
5. **Edit and preview** — Refine individual sections and review the content.
6. **Export** — Copy or download the complete release kit.

```mermaid
flowchart LR
    A[Creative brief] --> B[Compare three directions]
    B --> C[Select a direction]
    C --> D[Generate release kit]
    D --> E[Edit and preview]
    E --> F[Export]
    E -->|Refine one section| E
```

[Back to contents](#contents)

## Screenshots

**Creative brief** · Describe the film or track, then set the genre and mood.

![AfterCut brief with the synopsis for Last Stop, Indiranagar](docs/screenshots/01-brief-stage.png)

**Direction comparison** · Review a sample title, hook and visual approach for each pitch.

![Three campaign directions displayed side by side](docs/screenshots/02-directions-stage.png)

**Release kit** · Choose a title and see how it reads alongside the description and tags.

![Release kit editor beside the live video preview](docs/screenshots/03-kit-stage.png)

[Back to contents](#contents)

## Release kit

| Section | What you get |
| --- | --- |
| YouTube titles | Five options with live character counts |
| YouTube description | A hook, synopsis, call to action and space for supplied credits |
| Hashtags | Deduplicated tags formatted for copying |
| Instagram caption | Social copy in the selected tone |
| Short-form video concept | A 15–30 second plan with a hook, shot sequence and closing prompt |
| Thumbnail concept | Subject, framing, lighting, palette and optional overlay text |
| Thumbnail prompt | A text prompt for an image generation tool |
| Pinned comment | A question to start a conversation with viewers |

AfterCut produces text and creative briefs. It does not render videos, generate thumbnail images or publish to social platforms.

## Editing and exports

Select a title to update the **Video** preview, or switch to **Caption** to review Instagram copy. Each section supports manual editing. Depending on the section, you can regenerate it, shorten it, adjust the tone or give a custom instruction. **Undo** restores the previous version of that section.

Use **Copy all** for a quick handoff, **Markdown** for formatted notes, **plain text** for pasting into a publishing tool, or **JSON** for another application. All five titles must be 3–100 characters long before bulk copy or export.

[Back to contents](#contents)

## Getting Started

Use Node.js 22 LTS with npm and Git. Run these commands in a terminal.

```bash
git clone https://github.com/rakinmohammedrafeeq/aftercut.git
cd aftercut
npm ci
npm run dev
```

Open [localhost:3000](http://localhost:3000). You can explore the built-in samples immediately.

For **live generation**, copy `.env.example` to `.env.local` in the project root. On macOS or Linux, run `cp .env.example .env.local`. In Windows PowerShell, run `Copy-Item .env.example .env.local`.

| Variable | Purpose |
| --- | --- |
| `GEMINI_API_KEY` | Required for live requests. Replace the placeholder with your own key. |
| `GEMINI_MODEL` | Optional model override. The default is `gemini-3.5-flash-lite`. |

Restart the dev server after changing these values. Keep the key on the server and out of Git. **Gemini configured** means a key is present. **Connected** means a request succeeded during this session.

[Back to contents](#contents)

## Architecture

The studio runs on Next.js 15 with the App Router, React 19 and TypeScript. Tailwind CSS and Lucide provide the interface. The server uses the Google Gen AI SDK and Zod for structured generation and validation.

```mermaid
flowchart TB
    UI[Studio in the browser] <-->|One draft| LS[Browser localStorage]
    UI -->|Open sample| S[Curated projects]
    UI -->|Live request| API[Next.js route handlers]
    API --> V[Rate limit and input validation]
    V --> G[Server Gemini client]
    G <-->|Prompt and structured JSON| M[Gemini API]
    G --> C[Response checks]
    C -->|Result or error| UI
```

Live requests send the relevant brief and editing context to Gemini through the server. Only include material you have permission to share. The studio has no account system or cloud draft database.

## API reference

All POST routes accept JSON. The [request and response schemas](src/lib/schemas.ts) define the field names and limits.

| Method and path | Input | Successful response |
| --- | --- | --- |
| `GET /api/status` | None | `geminiConfigured` and `model` |
| `POST /api/directions` | `brief` | `directions`, an array of three pitches |
| `POST /api/release-kit` | `brief`, full `direction` object | `releaseKit` |
| `POST /api/refine` | `brief`, `direction`, `section`, `action`, `currentValue`, optional `customInstruction` | `section` and its updated `value` |

**Example request** · Send this body to `POST /api/directions` with `Content-Type: application/json`.

```json
{
  "brief": {
    "contentType": "film",
    "title": "Last Stop, Indiranagar",
    "concept": "On the last bus in Bengaluru, a conductor finds a ticket dated tomorrow with his own name on it.",
    "genre": "Mystery",
    "mood": "Tense and atmospheric"
  }
}
```

Use `film` or `music` for the format. A working title takes 2–120 characters and a concept takes 15–2,000. For the next call, pass the chosen direction object along with the same brief.

```mermaid
sequenceDiagram
    participant U as Creator
    participant B as Studio
    participant A as Server
    U->>B: Enter a brief
    B->>A: POST /api/directions
    A-->>B: Three pitches
    U->>B: Choose a pitch
    B->>A: POST /api/release-kit
    A-->>B: Eight sections
    opt Refine a single section
        U->>B: Ask for a shorter caption
        B->>A: POST /api/refine
        A-->>B: Updated caption
        B-->>U: Refresh preview and keep undo history
    end
```

[Back to contents](#contents)

## Generation checks

The server requests structured JSON and validates its shape. It normalizes hashtags and checks generated release copy for patterns such as unsupported credits, dates and streaming claims. These checks can miss mistakes. Review factual details before publishing.

```mermaid
flowchart TD
    A[Generate a release kit] --> B{Schema valid?}
    B -->|No| C[Return an error]
    B -->|Yes| D[Normalize and check claims]
    D --> E{Unsupported claim detected?}
    E -->|No| F[Return the kit]
    E -->|Yes| G{Already retried?}
    G -->|No| H[Generate once more]
    H --> B
    G -->|Yes| I[Return HTTP 422]
```

Refined descriptions and Instagram captions also undergo claim checks. A rejected refinement returns an error. Separately, the Gemini client can retry transient service failures up to twice with increasing delays.

## Draft safety

The browser keeps one active project in `localStorage`. AfterCut records the brief and direction used for a kit, so switching pitches cannot silently relabel existing copy.

```mermaid
stateDiagram-v2
    [*] --> Brief
    Brief --> Directions: Generate pitches
    Directions --> Current: Build a kit
    Current --> Current: Edit a section
    Current --> Outdated: Change brief or direction
    Outdated --> Directions: Refresh pitches
    Outdated --> Current: Rebuild with a valid direction
    Current --> Exported: Validate titles and export
    Exported --> Current: Continue editing
```

An outdated kit still shows its original direction. Bulk copy, export and AI refinement stay disabled while it is outdated. Export a copy before clearing browser data or switching devices.

[Back to contents](#contents)

## Project structure

| Path | Responsibility |
| --- | --- |
| [src/app](src/app) | Next.js pages, app layout and global styles |
| [src/app/api](src/app/api) | Status, direction, kit and refinement endpoints |
| [src/components/AfterCutStudio.tsx](src/components/AfterCutStudio.tsx) | Stage transitions, draft state and request handling |
| [src/lib/prompts.ts](src/lib/prompts.ts) | Instructions and context for each generation task |
| [src/lib/gemini.ts](src/lib/gemini.ts) | Model calls, response handling and retries |
| [src/lib/content-validation.ts](src/lib/content-validation.ts) | Checks for unsupported claims |
| [src/lib/storage.ts](src/lib/storage.ts) | Saving and restoring local drafts |
| [src/lib/export.ts](src/lib/export.ts) | Title checks and output formatting |
| [tests](tests) | Vitest suites for schemas, claims, exports and mocked API routes |

## Testing

```bash
npm run typecheck
npm run lint
npm run test
npm run build
```

Use `npm run test:watch` while developing. The mocked route tests do not verify live Gemini availability. To check a deployment, generate three pitches from a new brief, select the second, build the kit and refine one section. Then switch directions and confirm the old kit is marked outdated.

## Deployment

The [live app](https://aftercut-studio.vercel.app) runs on Vercel. To deploy your own copy, import the repository with the **Next.js** preset and the repository root as the project directory. Keep the default output settings. Add the server variables from [Getting started](#getting-started) to the target environment, then deploy again after any configuration change.

The [in-memory limiter](src/lib/rate-limit.ts) allows 25 requests per client key per minute on each instance. Separate server instances do not share counters. Monitor provider quotas if you host a public deployment.

## Troubleshooting

| Symptom | What to check |
| --- | --- |
| Live generation is unavailable | Check that the key is present in the running environment. Restart locally or redeploy after edits. |
| HTTP 400 | Check the JSON body, required fields and lengths against the schemas. |
| HTTP 422 | Review factual claims and add confirmed details to the brief before retrying. |
| HTTP 429 | Wait for the request window to reset and check provider quota. |
| Temporary provider error | Wait briefly and retry. Curated samples are available separately. |
| Export is disabled | Check all five title lengths and rebuild an outdated kit. |

[Back to contents](#contents)

## Roadmap

- Save multiple projects locally so a creator can switch between releases.
- Add read-only review links for a director or artist to approve copy.
- Turn the thumbnail prompt into an optional image preview.

---

<a name="author"></a>

<div align="center">

  <h3>AfterCut</h3>

  <p>One idea. A complete release campaign.</p>

  <p>
    Built by
    <a href="https://rakinmohammedrafeeq.vercel.app">Rakin Mohammed Rafeeq</a>
  </p>

  <p>
    <a href="https://rakinmohammedrafeeq.vercel.app">Portfolio</a> •
    <a href="https://github.com/rakinmohammedrafeeq">GitHub</a> •
    <a href="https://www.linkedin.com/in/rakinmohammedrafeeq">LinkedIn</a>
  </p>

  <p>
    <a href="https://aftercut-studio.vercel.app">Live App</a> •
    <a href="https://youtu.be/nQkKfLZzZKg">Watch Demo</a> •
    <a href="https://github.com/rakinmohammedrafeeq/aftercut/issues">Report an Issue</a>
  </p>

  <p><a href="#contents">↑ Back to Contents</a></p>

</div>
