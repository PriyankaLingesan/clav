# clav 🌱

**A little pixel place to feel better.**

clav is a cozy pixel-art wellness platform built around calming microgames and a
gentle AI companion. When you feel stressed, anxious, overwhelmed, or just worn out,
you open clav, play something small for a minute, and let Sprout — your companion —
keep you company. No pressure, no scores to chase.

clav runs **100% in the browser** and works **fully offline** as an installable PWA.
An optional Supabase backend lights up a live LLM companion and (in later phases) a
shared community and cloud sync — but nothing is required to run it.

> Think *Stardew Valley* + *Animal Crossing* + cozy retro Nintendo — a safe place,
> not a productivity app.

---

## ✨ Features

- **16 original microgames** across easy / medium / hard, each 30 seconds to a few minutes.
- **Sprout, an AI companion** that knows your progress (mood, streak, games, level)
  and offers gentle encouragement and game suggestions. Works offline with a warm
  built-in responder, or connects to a real LLM (Claude / GPT / Gemini) via a secure
  Supabase Edge Function proxy — see [`SUPABASE_SETUP.md`](./SUPABASE_SETUP.md).
- **A living homepage** — a parallax pixel landscape with drifting clouds, flapping
  birds, fluttering butterflies, swaying grass, and a day ↔ night toggle plus
  rain/snow weather.
- **Mood-based suggestions** — tell clav how you feel and it gently recommends games
  (or a chat with Sprout).
- **A Daily Calm Challenge** that's the same for everyone, every day.
- **Gentle progression** — XP, levels, a forgiving daily streak, 15 badges, and a
  collection of unlockable avatars, ambient tracks, environments, and pixel pets.
- **The Gratitude Forest** — write what you're thankful for and watch a forest grow,
  with mood tags, search, and a beautiful archive.
- **The Kindness Wall** — anonymous, pre-written pixel postcards you can add to.
- **Synthesized pixel audio** — every pop, click, chime, and piano note is generated
  live with the Web Audio API, so there are zero audio files and it all works offline.
- **Accessible & calm** — respects `prefers-reduced-motion`, keyboard-friendly,
  skip-link, soft focus rings, and never a harsh "you lost" screen.
- **One connected journey** — a **Growth Tree** that grows from everything you do,
  a **Wellness Journey** dashboard (XP, levels, streaks, play time, goals, milestones),
  mood-based recommendations, a daily challenge, journaling, and an anonymous
  **community garden** (Supabase, with reactions + moderation). Every action feeds
  the same progression.

## 🎮 The games

| Game | What you do |
|------|-------------|
| 🎈 **Balloon Pop** | Pop drifting balloons; quick taps build combos, gold balloons pop their neighbours. |
| 🐹 **Meadow Moles** | Gently boop cute critters peeking through swaying grass (3 difficulties). |
| 🧚 **Gratitude Forest** | Write a gratitude, a pixel fairy plants it, your forest grows. |
| 🌳 **Breathing Garden** | Follow the orb — a tree grows as you breathe (4·7·8 or box breathing). |
| 🎨 **Color Splash** | A cozy pixel coloring book: unlimited colors, brushes, undo, autosave. |
| 🏵️ **Zen Sand Garden** | Rake patterns into sand; a soft wind slowly smooths them away. |
| ✨ **Firefly Catch** | Gather glowing fireflies under stars and the northern lights. |
| 🫧 **Bubble Garden** | Pop floating bubbles that each reveal a kind word. |
| ☁️ **Memory Clouds** | Match cloud pairs at your own pace — no timer, each flip plays a note. |
| 🎹 **Rain Piano** | Tap falling raindrops to play soft piano notes; you can't play a wrong one. |
| 🎣 **Pixel Fishing** | Cast, wait for a nibble, and reel it in with a tap (timing). |
| 🌟 **Star Collector** | Connect drifting stars into your own constellations. |
| 🐟 **Koi Pond** | Koi follow your hand; tap to scatter food and watch them gather. |
| 🍎 **Fruit Catch** | Slide a basket to catch falling fruit; combos + golden fruit. |
| 📦 **Mini Sokoban** | Push crates onto soft spots — a cozy logic puzzle (levels). |
| 🧊 **Ice Glide** | Slide until you hit something; gather gems and reach home (levels). |

## 🤖 Sprout, the AI companion

Sprout lives at `/companion`. It receives a compact, privacy-light summary of your
progress and replies with warmth — celebrating streaks, suggesting a game that fits
your mood, or nudging you toward a breath. Two modes, same personality:

- **Offline (default):** a built-in, rule-based responder. No setup, no network.
- **Live LLM:** a Supabase Edge Function proxies to your chosen provider (Anthropic,
  OpenAI, or Google) behind one swappable interface. **Provider keys live only as
  server secrets — never in the browser.** See [`SUPABASE_SETUP.md`](./SUPABASE_SETUP.md).

## 🧰 Tech stack

- **React 18** + **TypeScript** (strict)
- **Vite 5** — instant dev server, code-splitting, optimized production build
- **Tailwind CSS** — custom cozy pixel theme (no neon, no glass, no gradients)
- **Framer Motion** — spring transitions and entrance animations
- **React Router 6** — lazy-loaded routes; each game is its own chunk
- **Web Audio API** — all sound effects and music synthesized at runtime
- **HTML Canvas** — particle systems and the more demanding games
- **vite-plugin-pwa** (Workbox) — offline support + installable app
- **localStorage** — all local persistence (with JSON export/import)
- **Supabase** *(optional)* — Postgres + RLS + Edge Functions; the Edge Function is
  the **secure LLM proxy** and the foundation for community + cloud sync. The active
  AI model is chosen by one server secret via a provider abstraction.

The app runs with **zero configuration** in local/offline mode. Adding a Supabase
project + a provider key lights up the live AI Companion — see
[`SUPABASE_SETUP.md`](./SUPABASE_SETUP.md).

## 🚀 Getting started

```bash
npm install
npm run dev        # http://localhost:5173
```

Other scripts:

```bash
npm run build      # type-check (tsc) + production build to dist/
npm run preview    # serve the production build locally
npm run typecheck  # tsc --noEmit
npm run lint       # eslint
```

## 📦 Deploy

The frontend is a static site — deploy `dist/` anywhere (Vercel config included).

```bash
npm i -g vercel
vercel --prod
```

For the live AI Companion + backend, follow [`SUPABASE_SETUP.md`](./SUPABASE_SETUP.md)
(create a project, push migrations, set a provider secret, deploy the `ai-chat`
Edge Function). Set `VITE_SUPABASE_URL` / `VITE_SUPABASE_ANON_KEY` in your host's env.

## 🗂️ Project structure

```
src/
├── engine/        # framework-free core: audio synth, particles, storage, RNG
├── games/         # one self-contained module per game + a lazy registry
├── components/    # pixel UI: buttons, panels, sprites, scene, weather, toasts
├── scenes/        # routed pages: Home, Arcade, GameShell, Garden, Companion, You
├── context/       # Settings · Save (progress) · Companion (chat)
├── services/      # companion: context builder, client (Edge Function), local fallback
├── config/        # env + feature flags (graceful degradation)
├── lib/           # supabase client (null-safe, lazy-loaded)
├── hooks/         # useGameLoop, useReducedMotion
├── data/          # hardcoded content: games, affirmations, achievements, unlocks…
└── styles/        # global pixel CSS + keyframes

supabase/
├── functions/ai-chat/   # secure LLM proxy (Deno Edge Function)
├── functions/_shared/   # cors, provider abstraction, prompt builder
└── migrations/          # SQL schema with Row-Level Security
```

See [`ARCHITECTURE.md`](./ARCHITECTURE.md) for diagrams and a deeper tour.

## ♿ Accessibility & performance

- Honors `prefers-reduced-motion`; keyboard nav, ARIA labels, live regions, skip-link.
- Routes, games, and the Supabase client are lazily loaded and code-split — the
  initial offline bundle is ~15 KB gzipped (app code) and the heavy AI client only
  downloads when a live backend is configured.
- Fully offline after first visit via the service worker.

## 🔒 Privacy

In offline mode clav collects nothing and sends nothing — all data stays in your
browser. With a backend configured, the companion sends a compact progress summary
to your own Supabase function to generate replies; provider keys never touch the
client. You can export or wipe everything from the **You** page.

## 📄 License

MIT — see [`LICENSE`](./LICENSE). Made with care, one pixel at a time. 🌿
