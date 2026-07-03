// ---------------------------------------------------------------------------
// clav · ai-chat Edge Function
//
// The secure server-side proxy for the AI Companion. The client never sees an
// LLM key — it posts the conversation + a compact progress snapshot here, and we
// dispatch to the configured provider (Anthropic / OpenAI / Gemini).
//
// Deploy:  supabase functions deploy ai-chat
// Secrets: supabase secrets set AI_PROVIDER=anthropic ANTHROPIC_API_KEY=...
// ---------------------------------------------------------------------------

import { corsHeaders, json } from "../_shared/cors.ts";
import { resolveProvider, type ChatMessage } from "../_shared/providers.ts";
import { buildSystemPrompt, type CompanionContext } from "../_shared/prompt.ts";

const MAX_MESSAGES = 24;
const MAX_CHARS = 4000;

interface ChatRequest {
  messages: ChatMessage[];
  context?: CompanionContext;
  provider?: string;
}

function sanitize(messages: ChatMessage[]): ChatMessage[] {
  return messages
    .filter((m) => m && (m.role === "user" || m.role === "assistant") && typeof m.content === "string")
    .map((m) => ({ role: m.role, content: m.content.slice(0, MAX_CHARS) }))
    .slice(-MAX_MESSAGES);
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });
  if (req.method !== "POST") return json({ error: "Method not allowed" }, 405);

  let body: ChatRequest;
  try {
    body = await req.json();
  } catch {
    return json({ error: "Invalid JSON body" }, 400);
  }

  const messages = sanitize(body.messages ?? []);
  if (messages.length === 0) return json({ error: "No messages provided" }, 400);
  if (messages[messages.length - 1].role !== "user") {
    return json({ error: "Last message must be from the user" }, 400);
  }

  const provider = resolveProvider(body.provider);
  const system = buildSystemPrompt(body.context ?? {});

  try {
    const reply = await provider.chat(system, messages, { maxTokens: 400 });
    return json({
      reply: reply || "I'm here with you. 🌱",
      provider: provider.name,
    });
  } catch (err) {
    console.error("ai-chat provider error:", err);
    // Distinguish a config problem (no key) from a transient upstream error so
    // the client can fall back gracefully and the operator can debug.
    const message = err instanceof Error ? err.message : "Unknown error";
    const isConfig = message.includes("not set as a function secret");
    return json(
      {
        error: isConfig ? "ai_not_configured" : "ai_upstream_error",
        detail: message,
      },
      isConfig ? 503 : 502,
    );
  }
});
