// ---------------------------------------------------------------------------
// LLM provider abstraction.
//
// One small interface, three interchangeable adapters. The active provider is
// chosen by the AI_PROVIDER secret (or a per-request override from an allowlist),
// so swapping models never touches the rest of the function — or the client.
// ---------------------------------------------------------------------------

export interface ChatMessage {
  role: "user" | "assistant";
  content: string;
}

export interface ChatProvider {
  readonly name: ProviderName;
  chat(
    system: string,
    messages: ChatMessage[],
    opts?: { maxTokens?: number; temperature?: number },
  ): Promise<string>;
}

export type ProviderName = "anthropic" | "openai" | "gemini";

const env = (k: string) => Deno.env.get(k);

class MissingKeyError extends Error {
  constructor(provider: string, key: string) {
    super(`${provider} selected but ${key} is not set as a function secret.`);
  }
}

// --- Anthropic (Claude) -----------------------------------------------------
const anthropic: ChatProvider = {
  name: "anthropic",
  async chat(system, messages, opts) {
    const key = env("ANTHROPIC_API_KEY");
    if (!key) throw new MissingKeyError("anthropic", "ANTHROPIC_API_KEY");
    const model = env("ANTHROPIC_MODEL") ?? "claude-3-5-haiku-latest";
    const res = await fetch("https://api.anthropic.com/v1/messages", {
      method: "POST",
      headers: {
        "x-api-key": key,
        "anthropic-version": "2023-06-01",
        "content-type": "application/json",
      },
      body: JSON.stringify({
        model,
        max_tokens: opts?.maxTokens ?? 400,
        temperature: opts?.temperature ?? 0.8,
        system,
        messages: messages.map((m) => ({ role: m.role, content: m.content })),
      }),
    });
    if (!res.ok) throw new Error(`Anthropic ${res.status}: ${await res.text()}`);
    const data = await res.json();
    return data?.content?.[0]?.text?.trim() ?? "";
  },
};

// --- OpenAI (GPT) -----------------------------------------------------------
const openai: ChatProvider = {
  name: "openai",
  async chat(system, messages, opts) {
    const key = env("OPENAI_API_KEY");
    if (!key) throw new MissingKeyError("openai", "OPENAI_API_KEY");
    const model = env("OPENAI_MODEL") ?? "gpt-4o-mini";
    const res = await fetch("https://api.openai.com/v1/chat/completions", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${key}`,
        "content-type": "application/json",
      },
      body: JSON.stringify({
        model,
        max_tokens: opts?.maxTokens ?? 400,
        temperature: opts?.temperature ?? 0.8,
        messages: [
          { role: "system", content: system },
          ...messages.map((m) => ({ role: m.role, content: m.content })),
        ],
      }),
    });
    if (!res.ok) throw new Error(`OpenAI ${res.status}: ${await res.text()}`);
    const data = await res.json();
    return data?.choices?.[0]?.message?.content?.trim() ?? "";
  },
};

// --- Google (Gemini) --------------------------------------------------------
const gemini: ChatProvider = {
  name: "gemini",
  async chat(system, messages, opts) {
    const key = env("GEMINI_API_KEY");
    if (!key) throw new MissingKeyError("gemini", "GEMINI_API_KEY");
    const model = env("GEMINI_MODEL") ?? "gemini-1.5-flash";
    const url =
      `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${key}`;
    const res = await fetch(url, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({
        systemInstruction: { parts: [{ text: system }] },
        contents: messages.map((m) => ({
          role: m.role === "assistant" ? "model" : "user",
          parts: [{ text: m.content }],
        })),
        generationConfig: {
          maxOutputTokens: opts?.maxTokens ?? 400,
          temperature: opts?.temperature ?? 0.8,
        },
      }),
    });
    if (!res.ok) throw new Error(`Gemini ${res.status}: ${await res.text()}`);
    const data = await res.json();
    return data?.candidates?.[0]?.content?.parts?.[0]?.text?.trim() ?? "";
  },
};

const PROVIDERS: Record<ProviderName, ChatProvider> = { anthropic, openai, gemini };

export function resolveProvider(requested?: string): ChatProvider {
  const fromEnv = (env("AI_PROVIDER") ?? "anthropic").toLowerCase();
  const pick = (requested ?? fromEnv).toLowerCase();
  if (pick in PROVIDERS) return PROVIDERS[pick as ProviderName];
  return PROVIDERS.anthropic;
}
