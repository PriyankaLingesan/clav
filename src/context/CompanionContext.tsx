import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import type { ReactNode } from "react";
import { load, save } from "@/engine/storage";
import { uid } from "@/engine/rng";
import { useSave } from "./SaveContext";
import { useSettings } from "./SettingsContext";
import { buildCompanionContext } from "@/services/companion/context";
import { requestCompanionReply } from "@/services/companion/client";
import { localReply } from "@/services/companion/local";
import type { ChatMessage } from "@/services/companion/types";

type Status = "idle" | "thinking";

interface CompanionCtx {
  messages: ChatMessage[];
  status: Status;
  send: (text: string) => Promise<void>;
  clear: () => void;
}

const Ctx = createContext<CompanionCtx | null>(null);
const STORAGE_KEY = "companion:v1";
const MAX_STORED = 60;

export function CompanionProvider({ children }: { children: ReactNode }) {
  const { data } = useSave();
  const { time } = useSettings();
  const [messages, setMessages] = useState<ChatMessage[]>(() =>
    load<ChatMessage[]>(STORAGE_KEY, [])
  );
  const [status, setStatus] = useState<Status>("idle");

  // Refs so `send` stays referentially stable but always sees the latest state.
  const dataRef = useRef(data);
  dataRef.current = data;
  const timeRef = useRef(time);
  timeRef.current = time;
  const messagesRef = useRef(messages);
  messagesRef.current = messages;

  const makeGreeting = useCallback((): ChatMessage => {
    const ctx = buildCompanionContext(dataRef.current, timeRef.current);
    const greeting = localReply(
      [{ id: "seed", role: "user", content: "hi", ts: Date.now() }],
      ctx
    );
    return { id: uid(), role: "assistant", content: greeting, ts: Date.now(), source: "local" };
  }, []);

  // First-ever open: greet warmly using local (instant, offline) logic.
  useEffect(() => {
    if (messagesRef.current.length === 0) setMessages([makeGreeting()]);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    save(STORAGE_KEY, messages.slice(-MAX_STORED));
  }, [messages]);

  const send = useCallback(async (text: string) => {
    const trimmed = text.trim();
    if (!trimmed) return;
    const userMsg: ChatMessage = { id: uid(), role: "user", content: trimmed, ts: Date.now() };
    const history = [...messagesRef.current, userMsg];
    setMessages(history);
    setStatus("thinking");
    try {
      const ctx = buildCompanionContext(dataRef.current, timeRef.current);
      
      let replyResult;
      try {
        replyResult = await requestCompanionReply(history, ctx);
      } catch (err) {
        console.warn("Companion live AI failed, falling back to local reply:", err);
        replyResult = { reply: localReply(history, ctx), source: "local" as const };
      }

      setMessages((m) => [
        ...m,
        { id: uid(), role: "assistant", content: replyResult.reply, ts: Date.now(), source: replyResult.source },
      ]);
    } finally {
      setStatus("idle");
    }
  }, []);

  const clear = useCallback(() => setMessages([makeGreeting()]), [makeGreeting]);

  const value = useMemo<CompanionCtx>(
    () => ({ messages, status, send, clear }),
    [messages, status, send, clear]
  );

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

// eslint-disable-next-line react-refresh/only-export-components
export function useCompanion(): CompanionCtx {
  const ctx = useContext(Ctx);
  if (!ctx) throw new Error("useCompanion must be used within CompanionProvider");
  return ctx;
}
