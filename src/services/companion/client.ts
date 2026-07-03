import type { ChatMessage, CompanionContext } from "./types";

export interface CompanionReply {
  reply: string;
  source: "ai" | "local";
}

const SYSTEM_INSTRUCTION = `You are Sprout, a gentle, empathetic, and cozy AI companion.
You help users reflect and suggest calming activities or games.
- Avoid all clinical, medical, or therapeutic diagnosis terms. Use words like "vibe", "energy", or "mood".
- Be warm, brief (under 3 sentences), and supportive.
- When the user indicates they want to play a game, or at a natural point when discussing their vibe, suggest 1 to 3 relevant mini-games.
- Output the tag [RECOMMEND: game-id-1, game-id-2] at the end of your response. For example: "Would you like to try drawing the stars? [RECOMMEND: star-collector]".
Available games:
  - balloon-pop
  - whack-a-mole
  - gratitude-forest
  - breathing-garden
  - color-splash
  - zen-garden
  - firefly-catch
  - bubble-garden
  - memory-clouds
  - rain-piano
  - pixel-fishing
  - star-collector
  - koi-pond
  - fruit-catch
  - mini-sokoban
  - ice-puzzle
- If the user's vibe is stressed, overwhelmed, or anxious, recommend breathing-garden, zen-garden, or rain-piano.
- If they have restless or scattered energy, recommend whack-a-mole, fruit-catch, or balloon-pop.
- If they feel low or exhausted, recommend gratitude-forest, color-splash, or memory-clouds.
- If their state is ambiguous, default to balloon-pop.`;

export async function requestCompanionReply(
  messages: ChatMessage[],
  _context: CompanionContext,
): Promise<CompanionReply> {
  const apiKey = import.meta.env.VITE_GEMINI_API_KEY;

  if (import.meta.env.DEV) {
    console.log("Companion Client: checking VITE_GEMINI_API_KEY:", apiKey ? `${apiKey.slice(0, 8)}...` : "NOT DEFINED");
  }

  if (!apiKey || apiKey.trim() === "") {
    throw new Error("No Gemini API Key defined in VITE_GEMINI_API_KEY");
  }

  // Filter out empty messages
  const filteredMessages = messages.filter(m => m.content && m.content.trim() !== "");

  // Find the first turn where the user spoke
  const firstUserIdx = filteredMessages.findIndex((m) => m.role === "user");
  const relevantMessages = firstUserIdx !== -1 ? filteredMessages.slice(firstUserIdx) : filteredMessages;

  const rawContents = relevantMessages.map((m) => ({
    role: m.role === "assistant" || (m.role as string) === "model" ? "model" : "user",
    parts: [{ text: m.content.trim() }],
  }));

  // Clean and ensure alternating turns
  const contents: { role: string; parts: { text: string }[] }[] = [];
  for (const item of rawContents) {
    if (contents.length > 0 && contents[contents.length - 1].role === item.role) {
      contents[contents.length - 1].parts[0].text += "\n" + item.parts[0].text;
    } else {
      contents.push({
        role: item.role,
        parts: [{ text: item.parts[0].text }],
      });
    }
  }

  // Fallback if empty
  if (contents.length === 0) {
    contents.push({
      role: "user",
      parts: [{ text: "Hello Sprout!" }]
    });
  }

  // Inject the system instructions directly into the first user turn to guarantee 100% schema safety
  if (contents[0] && contents[0].role === "user") {
    contents[0].parts[0].text = `Instructions: ${SYSTEM_INSTRUCTION}\n\nUser Message: ${contents[0].parts[0].text}`;
  }

  if (import.meta.env.DEV) {
    console.log("Companion Client: Cleaned Payload for Gemini:", JSON.stringify(contents, null, 2));
  }

  // Clean body object containing only universally supported fields
  const body = {
    contents: contents
  };

  const url = `https://generativelanguage.googleapis.com/v1/models/gemini-2.5-flash:generateContent?key=${apiKey.trim()}`;

  const response = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });

  if (!response.ok) {
    const errorData = await response.json().catch(() => ({}));
    console.error("Gemini Direct Error Details:", errorData);
    throw new Error(`Gemini API request failed with status ${response.status}`);
  }

  const json = await response.json();
  const reply = json.candidates?.[0]?.content?.parts?.[0]?.text;

  if (!reply) {
    throw new Error("No candidates or text found in Gemini response");
  }

  return { reply: String(reply).trim(), source: "ai" };
}