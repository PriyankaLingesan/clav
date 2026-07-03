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
import { ACH_BY_ID } from "@/data/achievements";
import { GAMES, type Mood } from "@/data/games";
import { levelFromXp, levelProgress, unlocksForLevel } from "@/data/unlocks";

export interface GratitudeEntry {
  id: string;
  text: string;
  tag: Mood | "calm" | "joy" | "hope" | "love";
  date: string;
}
export interface MoodEntry {
  mood: Mood;
  date: string;
}
export interface KindnessNote {
  id: string;
  text: string;
  date: string;
}
export interface JournalEntry {
  id: string;
  text: string;
  date: string;
}

export interface SaveData {
  version: number;
  createdAt: string;
  xp: number;
  totalSessions: number;
  streak: { count: number; lastDay: string | null };
  games: Record<string, { plays: number; best: number }>;
  achievements: string[];
  counters: Record<string, number>;
  gratitude: GratitudeEntry[];
  mood: MoodEntry[];
  kindness: KindnessNote[];
  journal: JournalEntry[];
  daily: { day: string | null };
  avatar: string;
  recentPlays: string[];
}

export interface Toast {
  id: string;
  kind: "achievement" | "level" | "info";
  title: string;
  desc: string;
  emoji: string;
}

const FRESH: SaveData = {
  version: 1,
  createdAt: new Date().toISOString(),
  xp: 0,
  totalSessions: 0,
  streak: { count: 0, lastDay: null },
  games: {},
  achievements: [],
  counters: {},
  gratitude: [],
  mood: [],
  kindness: [],
  journal: [],
  daily: { day: null },
  avatar: "🌱",
  recentPlays: [],
};

export const todayKey = (d = new Date()) =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(
    d.getDate()
  ).padStart(2, "0")}`;

function daysBetween(a: string, b: string) {
  const da = new Date(a + "T00:00:00").getTime();
  const db = new Date(b + "T00:00:00").getTime();
  return Math.round((db - da) / 86400000);
}

/** Pure: returns the list of achievement ids that the snapshot now qualifies for. */
function evaluate(d: SaveData): string[] {
  const got = new Set(d.achievements);
  const add: string[] = [];
  const give = (id: string, cond: boolean) => {
    if (cond && !got.has(id)) add.push(id);
  };
  give("first-visit", true);
  give("first-game", d.totalSessions >= 1);
  give("five-games", d.totalSessions >= 5);
  give("all-games", GAMES.every((g) => (d.games[g.id]?.plays ?? 0) > 0));
  give("streak-3", d.streak.count >= 3);
  give("streak-7", d.streak.count >= 7);
  give("gratitude-1", d.gratitude.length >= 1);
  give("gratitude-10", d.gratitude.length >= 10);
  give("breath-cycle", (d.counters.breathSessions ?? 0) >= 1);
  give("balloon-50", (d.counters.balloonsPopped ?? 0) >= 50);
  give("color-finish", (d.counters.colorFinished ?? 0) >= 1);
  give("firefly-20", (d.counters.firefliesCaught ?? 0) >= 20);
  give("level-5", levelFromXp(d.xp) >= 5);
  give("daily-done", d.daily.day === todayKey());
  give("kindness", d.kindness.length >= 1);
  give("journal-1", d.journal.length >= 1);
  give("playtime-30", (d.counters.playSeconds ?? 0) >= 1800);
  give("challenges-7", (d.counters.challengesDone ?? 0) >= 7);
  return add;
}

interface SaveCtx {
  data: SaveData;
  level: number;
  progress: ReturnType<typeof levelProgress>;
  toasts: Toast[];
  dismissToast: (id: string) => void;
  pushToast: (t: Omit<Toast, "id">) => void;
  recordPlay: (gameId: string, score?: number) => void;
  addXp: (n: number) => void;
  bump: (counter: string, by?: number) => void;
  addGratitude: (text: string, tag: GratitudeEntry["tag"]) => void;
  removeGratitude: (id: string) => void;
  logMood: (mood: Mood) => void;
  addKindness: (text: string) => void;
  addJournal: (text: string) => void;
  removeJournal: (id: string) => void;
  completeDaily: () => void;
  setAvatar: (a: string) => void;
  reset: () => void;
}

const Ctx = createContext<SaveCtx | null>(null);

export function SaveProvider({ children }: { children: ReactNode }) {
  const [data, setData] = useState<SaveData>(() => ({
    ...FRESH,
    ...load("save", FRESH),
  }));
  const [toasts, setToasts] = useState<Toast[]>([]);

  useEffect(() => {
    save("save", data);
  }, [data]);

  const pushToast = useCallback((t: Omit<Toast, "id">) => {
    const toast = { ...t, id: uid() };
    setToasts((cur) => [...cur.slice(-3), toast]);
    setTimeout(
      () => setToasts((cur) => cur.filter((x) => x.id !== toast.id)),
      5200
    );
  }, []);

  const dismissToast = useCallback(
    (id: string) => setToasts((cur) => cur.filter((x) => x.id !== id)),
    []
  );

  /** Pure state update that also folds in any freshly earned achievements. */
  const mutate = useCallback((fn: (d: SaveData) => SaveData) => {
    setData((prev) => {
      const next = fn(prev);
      const earned = evaluate(next);
      return earned.length
        ? { ...next, achievements: [...next.achievements, ...earned] }
        : next;
    });
  }, []);

  // Seed first-visit (and any newly-added rules) on mount.
  useEffect(() => {
    mutate((d) => d);
  }, [mutate]);

  // --- Toast emitters: diff committed state, fully idempotent. ---
  const seenAch = useRef<Set<string>>(new Set(data.achievements));
  useEffect(() => {
    data.achievements.forEach((id) => {
      if (!seenAch.current.has(id)) {
        seenAch.current.add(id);
        const a = ACH_BY_ID[id];
        if (a)
          pushToast({
            kind: "achievement",
            title: a.name,
            desc: a.desc,
            emoji: a.emoji,
          });
      }
    });
  }, [data.achievements, pushToast]);

  const seenLevel = useRef(levelFromXp(data.xp));
  useEffect(() => {
    const lv = levelFromXp(data.xp);
    if (lv > seenLevel.current) {
      for (let l = seenLevel.current + 1; l <= lv; l++) {
        const us = unlocksForLevel(l);
        pushToast({
          kind: "level",
          title: `Level ${l}!`,
          desc: us.length
            ? `Unlocked: ${us.map((u) => u.name).join(", ")}`
            : "You're settling in nicely.",
          emoji: "⭐",
        });
      }
      seenLevel.current = lv;
    }
  }, [data.xp, pushToast]);

  const addXp = useCallback(
    (n: number) => mutate((d) => ({ ...d, xp: d.xp + n })),
    [mutate]
  );

  const bump = useCallback(
    (counter: string, by = 1) =>
      mutate((d) => ({
        ...d,
        counters: { ...d.counters, [counter]: (d.counters[counter] ?? 0) + by },
      })),
    [mutate]
  );

  const recordPlay = useCallback(
    (gameId: string, score = 0) =>
      mutate((d) => {
        const today = todayKey();
        let streak = d.streak;
        if (d.streak.lastDay !== today) {
          const gap =
            d.streak.lastDay == null
              ? Infinity
              : daysBetween(d.streak.lastDay, today);
          streak = { count: gap === 1 ? d.streak.count + 1 : 1, lastDay: today };
        }
        const prevGame = d.games[gameId] ?? { plays: 0, best: 0 };
        const recent = d.recentPlays ? [...d.recentPlays] : [];
        recent.push(gameId);
        if (recent.length > 5) recent.shift();
        return {
          ...d,
          totalSessions: d.totalSessions + 1,
          xp: d.xp + 12 + Math.min(40, Math.floor(score / 10)),
          streak,
          games: {
            ...d.games,
            [gameId]: {
              plays: prevGame.plays + 1,
              best: Math.max(prevGame.best, score),
            },
          },
          recentPlays: recent,
        };
      }),
    [mutate]
  );

  const addGratitude = useCallback(
    (text: string, tag: GratitudeEntry["tag"]) =>
      mutate((d) => ({
        ...d,
        xp: d.xp + 8,
        gratitude: [
          { id: uid(), text, tag, date: new Date().toISOString() },
          ...d.gratitude,
        ],
      })),
    [mutate]
  );

  const removeGratitude = useCallback(
    (id: string) =>
      mutate((d) => ({ ...d, gratitude: d.gratitude.filter((g) => g.id !== id) })),
    [mutate]
  );

  const logMood = useCallback(
    (mood: Mood) =>
      mutate((d) => ({
        ...d,
        mood: [{ mood, date: new Date().toISOString() }, ...d.mood].slice(0, 120),
      })),
    [mutate]
  );

  const addKindness = useCallback(
    (text: string) =>
      mutate((d) => ({
        ...d,
        xp: d.xp + 5,
        kindness: [
          { id: uid(), text, date: new Date().toISOString() },
          ...d.kindness,
        ],
      })),
    [mutate]
  );

  const addJournal = useCallback(
    (text: string) =>
      mutate((d) => ({
        ...d,
        xp: d.xp + 6,
        journal: [
          { id: uid(), text, date: new Date().toISOString() },
          ...d.journal,
        ],
      })),
    [mutate]
  );

  const removeJournal = useCallback(
    (id: string) =>
      mutate((d) => ({ ...d, journal: d.journal.filter((j) => j.id !== id) })),
    [mutate]
  );

  const completeDaily = useCallback(
    () =>
      mutate((d) =>
        d.daily.day === todayKey()
          ? d
          : {
              ...d,
              xp: d.xp + 25,
              daily: { day: todayKey() },
              counters: {
                ...d.counters,
                challengesDone: (d.counters.challengesDone ?? 0) + 1,
              },
            }
      ),
    [mutate]
  );

  const setAvatar = useCallback(
    (avatar: string) => mutate((d) => ({ ...d, avatar })),
    [mutate]
  );

  const reset = useCallback(() => {
    const fresh = { ...FRESH, createdAt: new Date().toISOString() };
    seenAch.current = new Set(fresh.achievements);
    seenLevel.current = 1;
    setData(fresh);
    save("save", fresh);
  }, []);

  const value = useMemo<SaveCtx>(
    () => ({
      data,
      level: levelFromXp(data.xp),
      progress: levelProgress(data.xp),
      toasts,
      dismissToast,
      pushToast,
      recordPlay,
      addXp,
      bump,
      addGratitude,
      removeGratitude,
      logMood,
      addKindness,
      addJournal,
      removeJournal,
      completeDaily,
      setAvatar,
      reset,
    }),
    [
      data,
      toasts,
      dismissToast,
      pushToast,
      recordPlay,
      addXp,
      bump,
      addGratitude,
      removeGratitude,
      logMood,
      addKindness,
      addJournal,
      removeJournal,
      completeDaily,
      setAvatar,
      reset,
    ]
  );

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

// eslint-disable-next-line react-refresh/only-export-components
export function useSave(): SaveCtx {
  const ctx = useContext(Ctx);
  if (!ctx) throw new Error("useSave must be used within SaveProvider");
  return ctx;
}
