# ResumeForge AI

An AI-powered, ATS-friendly resume builder. No accounts, no backend database — your resume
lives in your browser (IndexedDB) and autosaves as you type. AI features stream from the
Google Gemini API; everything else works fully offline.

## Features

- **Split-screen builder** — form on the left, live Letter-sized preview on the right, with a
  draggable divider. Sections reorder via drag and drop; edits support undo/redo (Ctrl+Z / Ctrl+Shift+Z).
- **AI writing assistant** — per-bullet rewrite, bullet generation from plain-language
  descriptions, and a professional summary generator. Four tone presets (impactful, concise,
  executive, entry-level). Responses stream token-by-token and are cached per request.
- **ATS optimization engine** — a 0–100 compatibility score computed from contact
  parseability, section structure, content strength, formatting safety, and length. Every
  issue explains *why* it hurts parsing.
- **Job description matcher** — paste a posting, get its screening keywords (AI-extracted,
  with a fully local fallback), see what's missing, and add keywords in one click.
- **Three ATS-safe templates** — Meridian (serif classic), Atlas (modern sans), Slate
  (compact). All single-column, standard fonts, semantic structure. Switching never loses data.
- **Exports** — PDF with real selectable text (via `@react-pdf/renderer`), Word (.docx), and
  plain text. Export libraries are lazy-loaded only when you export.

## Getting started

```bash
npm install
cp .env.example .env.local   # add your GOOGLE_GENERATIVE_AI_API_KEY
npm run dev
```

Open http://localhost:3000. Without an API key the app still runs — editing, ATS scoring,
job matching (local analysis), and all exports work; only AI generation is disabled.

## Environment variables

| Variable | Required | Description |
| --- | --- | --- |
| `GOOGLE_GENERATIVE_AI_API_KEY` | For AI features | Google Gemini API key (free at [aistudio.google.com/apikey](https://aistudio.google.com/apikey)) |
| `GEMINI_MODEL` | No | Model override (default `gemini-2.5-flash`) |

## Stack

Next.js 14 (App Router, TypeScript) · Tailwind CSS + shadcn-style components · Zustand
(+ zundo for undo/redo) · Vercel AI SDK + `@ai-sdk/google` · dnd-kit · localForage ·
`@react-pdf/renderer` · `docx` · Framer Motion · Zod

## Project structure

```
app/                # routes: landing, /builder, /api/ai
components/ui/      # shadcn-style primitives
components/resume/  # editor, preview, ATS widgets, export, templates
components/ai/      # AI assistant UI (rewrite popover, bullet dialog, summary)
lib/ai/             # prompt templates + streaming client with cache
lib/ats/            # scoring engine + keyword extraction/matching
lib/export/         # pdf / docx / txt generation (lazy-loaded)
store/              # Zustand stores (resume + UI)
types/              # resume schema (Zod) — single source of truth
```

## Deployment

Designed for Vercel: push the repo, set `GOOGLE_GENERATIVE_AI_API_KEY`, deploy. The AI route runs on
the Edge runtime.
