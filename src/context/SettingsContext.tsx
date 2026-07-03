import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import type { ReactNode } from "react";
import { load, save } from "@/engine/storage";
import {
  setMuted,
  setMusicOn,
  unlockAudio,
  playSfx,
  type SfxName,
} from "@/engine/audio";

export type TimeOfDay = "day" | "night";
export type Weather = "clear" | "rain" | "snow";

interface Settings {
  time: TimeOfDay;
  weather: Weather;
  muted: boolean;
  music: boolean;
  reducedFx: boolean;
}

interface SettingsCtx extends Settings {
  setTime: (t: TimeOfDay) => void;
  toggleTime: () => void;
  setWeather: (w: Weather) => void;
  toggleMuted: () => void;
  toggleMusic: () => void;
  setReducedFx: (v: boolean) => void;
  sfx: (name: SfxName) => void;
}

const DEFAULTS: Settings = {
  time: "day",
  weather: "clear",
  muted: false,
  music: false,
  reducedFx: false,
};

const Ctx = createContext<SettingsCtx | null>(null);

export function SettingsProvider({ children }: { children: ReactNode }) {
  const [settings, setSettings] = useState<Settings>(() =>
    load("settings", DEFAULTS)
  );

  useEffect(() => {
    save("settings", settings);
    setMuted(settings.muted);
  }, [settings]);

  useEffect(() => {
    if (!settings.muted) setMusicOn(settings.music);
    else setMusicOn(false);
  }, [settings.music, settings.muted]);

  const sfx = useCallback(
    (name: SfxName) => {
      if (!settings.muted) playSfx(name);
    },
    [settings.muted]
  );

  // First interaction unlocks the AudioContext (browser policy).
  useEffect(() => {
    const handler = () => {
      unlockAudio();
      window.removeEventListener("pointerdown", handler);
      window.removeEventListener("keydown", handler);
    };
    window.addEventListener("pointerdown", handler);
    window.addEventListener("keydown", handler);
    return () => {
      window.removeEventListener("pointerdown", handler);
      window.removeEventListener("keydown", handler);
    };
  }, []);

  const value = useMemo<SettingsCtx>(
    () => ({
      ...settings,
      setTime: (time) => setSettings((s) => ({ ...s, time })),
      toggleTime: () =>
        setSettings((s) => ({ ...s, time: s.time === "day" ? "night" : "day" })),
      setWeather: (weather) => setSettings((s) => ({ ...s, weather })),
      toggleMuted: () => setSettings((s) => ({ ...s, muted: !s.muted })),
      toggleMusic: () => setSettings((s) => ({ ...s, music: !s.music })),
      setReducedFx: (reducedFx) => setSettings((s) => ({ ...s, reducedFx })),
      sfx,
    }),
    [settings, sfx]
  );

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

// eslint-disable-next-line react-refresh/only-export-components
export function useSettings(): SettingsCtx {
  const ctx = useContext(Ctx);
  if (!ctx) throw new Error("useSettings must be used within SettingsProvider");
  return ctx;
}
