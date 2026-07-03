import { lazy } from "react";
import type { ComponentType, LazyExoticComponent } from "react";

/** Each game is code-split — only the one being played is downloaded. */
export const GAME_COMPONENTS: Record<string, LazyExoticComponent<ComponentType>> = {
  "balloon-pop": lazy(() => import("./BalloonPop")),
  "whack-a-mole": lazy(() => import("./MeadowMoles")),
  "gratitude-forest": lazy(() => import("./GratitudeForest")),
  "breathing-garden": lazy(() => import("./BreathingGarden")),
  "color-splash": lazy(() => import("./ColorSplash")),
  "zen-garden": lazy(() => import("./ZenGarden")),
  "firefly-catch": lazy(() => import("./FireflyCatch")),
  "bubble-garden": lazy(() => import("./BubbleGarden")),
  "memory-clouds": lazy(() => import("./MemoryClouds")),
  "rain-piano": lazy(() => import("./RainPiano")),
  "pixel-fishing": lazy(() => import("./PixelFishing")),
  "star-collector": lazy(() => import("./StarCollector")),
  "koi-pond": lazy(() => import("./KoiPond")),
  "fruit-catch": lazy(() => import("./FruitCatch")),
  "mini-sokoban": lazy(() => import("./MiniSokoban")),
  "ice-puzzle": lazy(() => import("./IceGlide")),
};
