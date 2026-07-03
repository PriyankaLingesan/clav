# clav — Backend & AI Setup (Supabase)

clav runs **fully offline with no setup** — the AI Companion (Sprout) falls back to
a warm, built-in responder, and everything else uses local storage. This guide is
only needed to light up the **live AI Companion** and (later phases) the shared
community garden and cloud sync.

Everything is designed to degrade gracefully: if these values are missing, the app
still builds and runs, just in local/offline mode.

---

## 1. Create a Supabase project

1. Go to [supabase.com](https://supabase.com) → **New project**.
2. Once it's ready, open **Project Settings → API** and copy:
   - **Project URL** → `VITE_SUPABASE_URL`
   - **anon public key** → `VITE_SUPABASE_ANON_KEY`

Create a `.env` in the project root (copy from `.env.example`):

```bash
cp .env.example .env
```

```dotenv
VITE_SUPABASE_URL=https://YOUR-PROJECT.supabase.co
VITE_SUPABASE_ANON_KEY=eyJhbGci...
VITE_AI_PROVIDER_LABEL=Claude   # optional, cosmetic
```

> The anon key is safe to ship to the browser — it's protected by Row-Level
> Security. **LLM provider keys are never put here.**

## 2. Install the Supabase CLI & link

```bash
npm i -g supabase
supabase login
supabase link --project-ref YOUR-PROJECT-REF
```

## 3. Apply the database migrations

```bash
supabase db push
```

This creates the `ai_conversations` / `ai_messages` tables with Row-Level Security
(used for optional cloud chat memory). Community tables arrive in a later phase.

## 4. Configure the AI provider (server-side secrets)

The LLM key lives **only** as an Edge Function secret — never in the client bundle.
Pick one provider and set its key:

```bash
# Anthropic (default)
supabase secrets set AI_PROVIDER=anthropic
supabase secrets set ANTHROPIC_API_KEY=sk-ant-...

# …or OpenAI
supabase secrets set AI_PROVIDER=openai
supabase secrets set OPENAI_API_KEY=sk-...

# …or Google Gemini
supabase secrets set AI_PROVIDER=gemini
supabase secrets set GEMINI_API_KEY=...
```

Optional model overrides:

```bash
supabase secrets set ANTHROPIC_MODEL=claude-3-5-haiku-latest
supabase secrets set OPENAI_MODEL=gpt-4o-mini
supabase secrets set GEMINI_MODEL=gemini-1.5-flash
```

Switching providers later is just `supabase secrets set AI_PROVIDER=...` — no code
change anywhere, thanks to the provider abstraction in
`supabase/functions/_shared/providers.ts`.

## 5. Deploy the Edge Function

```bash
supabase functions deploy ai-chat
```

That's it. Restart `npm run dev`; Sprout's header will show "online" and replies now
come from your chosen model. The conversation context (mood, streak, games, level,
gratitudes…) is summarized client-side and sent with each request so replies are
personal.

---

## Architecture notes

```
Browser (React)
  └─ services/companion/client.ts
        └─ supabase.functions.invoke("ai-chat")     ← anon key, RLS-safe
              └─ Edge Function: supabase/functions/ai-chat   ← holds LLM secret
                    └─ _shared/providers.ts   (anthropic | openai | gemini)
```

- **Security:** provider keys exist only as Edge Function secrets. The client only
  ever holds the public anon key.
- **Swappable models:** one `ChatProvider` interface, three adapters, selected by
  the `AI_PROVIDER` secret.
- **Graceful degradation:** no env → `features.aiLive === false` → local responder.
  Any network/provider error also falls back to local, so the companion never breaks.
- **Reusable foundation:** the same Supabase project + RLS conventions will back the
  community garden, achievements sync, and cloud saves in later phases.

## Troubleshooting

| Symptom | Fix |
|---|---|
| Sprout always says "offline companion" | `.env` missing/!restarted dev server, or `VITE_SUPABASE_*` empty. |
| Replies fall back to local with a backend set | Check `supabase functions logs ai-chat`; usually a missing/invalid provider key (returns `ai_not_configured`). |
| 401/JWT errors | `supabase/config.toml` keeps `verify_jwt = false` for `ai-chat`; redeploy if changed. |
| CORS errors | The function returns permissive CORS headers; ensure you're calling via `functions.invoke`, not a raw fetch to the wrong URL. |

---

## Community garden (Phase 5)

The Anonymous Garden is a shared wall of gratitude / encouragement posts with
positive-only reactions and report-based moderation. It uses the same Supabase
project — no extra services.

1. **Apply the migration** (creates `garden_posts`, `post_reactions`, `post_reports`,
   the `garden_feed` view, RLS policies, the report→soft-hide trigger, and realtime):

   ```bash
   supabase db push
   ```

2. **Enable anonymous sign-ins** (already set in `supabase/config.toml`, but confirm
   in the dashboard under **Authentication → Providers → Anonymous**). Posts are
   owned by an anonymous user id so people can edit/remove their own, but no one is
   ever identified.

3. **Realtime** is turned on for `garden_posts` and `post_reactions` by the migration
   (added to the `supabase_realtime` publication), so the feed updates live.

That's all — when `VITE_SUPABASE_*` are set, the Garden page shows the live
community feed. Without a backend it gracefully falls back to the on-device
Kindness Wall.

**Moderation model**
- Client-side: a small profanity/harassment filter blocks the obvious before posting.
- Server-side: anyone can **report** a post; after 3 reports a trigger sets
  `hidden = true` and it drops out of the `garden_feed` view (soft-hide). The author
  can still see and delete their own posts.
- RLS guarantees users can only write/edit/delete **their own** posts, reactions, and
  reports, while everyone can read the non-hidden feed.

**Reusable for later phases:** the same anonymous-auth + RLS pattern backs cloud
saves, achievements sync, and AI memory (the `ai_*` tables from Phase 2).
