# clav — Architecture

clav is a single-page React app with **no backend**. It's organised in layers so the
game logic never touches React directly and the UI never reaches into storage.

## High-level diagram

```mermaid
flowchart TD
  subgraph Browser
    direction TB
    UI["React UI (scenes + components)"]
    Ctx["Context layer\nSettingsContext · SaveContext"]
    Engine["Engine (framework-free)\naudio · particles · storage · rng"]
    Games["Game modules\n(lazy-loaded, code-split)"]
    LS[("localStorage")]
    WA[["Web Audio API"]]
    CV[["Canvas 2D"]]
    SW["Service Worker (Workbox)\noffline precache"]
  end

  UI --> Ctx
  Games --> Ctx
  Games --> Engine
  UI --> Engine
  Ctx --> Engine
  Engine --> LS
  Engine --> WA
  Games --> CV
  SW -. caches .-> UI
```

## Layers

**Engine (`src/engine`)** — plain TypeScript, zero React. This is the reusable core:

- `audio.ts` — a small synth. Every SFX, the generative ambient pad, and the piano
  notes are built from oscillators/noise at runtime. No audio assets ship.
- `particles.ts` — a square-pixel `ParticleSystem` drawn to a canvas.
- `storage.ts` — versioned, fail-safe `localStorage` wrapper + export/import.
- `rng.ts` — random helpers and a deterministic `dailySeed` (so the Daily Challenge
  is identical for everyone on a given day).

**Context (`src/context`)** — two providers expose app state through hooks:

- `SettingsContext` — time of day, weather, mute, music, and a throttled `sfx()`.
  Syncs to `localStorage` and drives the audio engine.
- `SaveContext` — the single source of truth for progress: XP/level, streak,
  per-game stats, achievements, counters, gratitudes, moods, kindness notes, daily
  challenge, and avatar. All mutations go through a pure `mutate()` that folds in any
  newly-earned achievements; toasts are emitted from **effects that diff committed
  state**, which keeps everything idempotent under React StrictMode.

**Games (`src/games`)** — each game is a self-contained component that reads input,
runs its own loop (via the `useGameLoop` rAF hook or timers), renders with Canvas or
DOM, and reports results through `useSave()` (`recordPlay`, `bump`). A small
`registry.ts` maps game ids to `React.lazy` imports so each game is its own JS chunk
and only downloads when opened.

**Scenes (`src/scenes`)** — routed pages composed from components:
`Home`, `Arcade`, `GameShell` (hosts a game with an error boundary + suspense),
`Garden` (gratitude archive + Kindness Wall), `You` (profile/progress), `NotFound`.

**Components (`src/components`)** — the pixel design system: `PixelButton`,
`PixelPanel`, `sprites`, `LivingScene` (the animated landscape), `Weather`,
`ParticleCanvas`, `Toasts`, `SessionEnd`, `ErrorBoundary`, `TopBar`, `GameCard`.

## Data flow for a game session

```mermaid
sequenceDiagram
  participant P as Player
  participant G as Game module
  participant E as Engine (audio/particles)
  participant S as SaveContext
  participant L as localStorage

  P->>G: tap / drag
  G->>E: playSfx() + particle burst
  G->>G: update loop (rAF / timers)
  G->>S: bump("balloonsPopped")
  Note over G: round ends
  G->>S: recordPlay(id, score)
  S->>S: add XP, update streak, evaluate achievements
  S->>L: persist save
  S-->>P: level-up / achievement toast
```

## Rendering & performance

- Routes and games are **lazy-loaded** and code-split (initial bundle ≈ 100 KB gzip
  before any game).
- Canvas games keep all hot state in refs and only call `setState` for HUD values
  that actually change, so React doesn't re-render every frame.
- `prefers-reduced-motion` is respected globally in CSS and in the `Weather`/scene
  animations.
- Vite manually chunks `react`/`react-dom`/`router` and `framer-motion` so they cache
  independently of app code.

## Why no backend

The product is about a private, safe moment — not a social graph. Removing the server
(and AI) makes clav instant, free to run, fully offline, and privacy-preserving by
construction. The persistence layer is deliberately a thin `localStorage` wrapper with
JSON export/import, so a backend could be added later behind the same `SaveContext`
API without touching any game code.

---

## AI Companion & backend (Phase 2)

The companion ("Sprout") is layered so the UI never knows or cares which provider
is active, and the app still runs with no backend at all.

```mermaid
flowchart LR
  UI["Companion scene\n(scenes/Companion)"] --> CtxP["CompanionContext\n(conversation state, local memory)"]
  CtxP --> Client["services/companion/client"]
  Client -->|aiLive| Edge["Supabase Edge Function\nai-chat"]
  Client -->|offline / fallback| Local["services/companion/local\n(scripted responder)"]
  Edge --> Prov["_shared/providers\nanthropic · openai · gemini"]
  Builder["services/companion/context\n(summarize SaveContext)"] --> Client
```

Key decisions:

- **Security:** LLM keys are only ever Supabase Edge Function secrets. The browser
  holds just the public anon key. `services/companion/client` posts the conversation
  plus a compact progress summary; the function builds the system prompt and calls
  the provider.
- **Provider abstraction:** one `ChatProvider` interface, three adapters, selected by
  the `AI_PROVIDER` secret (`_shared/providers.ts`). Swapping models is config-only.
- **Graceful degradation:** `config/features.ts` derives `aiLive` from whether a
  Supabase project is configured. No backend (or any error) → the warm local
  responder. The Supabase client is dynamically imported so its weight is only paid
  when a backend is present.
- **Memory:** conversations persist locally today; `supabase/migrations/0001_ai_memory.sql`
  defines RLS-protected `ai_conversations` / `ai_messages` tables for optional cloud
  sync once auth lands.
- **Backwards compatible:** `SaveContext` remains the single source of truth for
  progress; the backend is purely additive.
