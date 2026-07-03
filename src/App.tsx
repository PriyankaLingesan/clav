import { Suspense, lazy } from "react";
import { Route, Routes } from "react-router-dom";
import { TopBar } from "./components/TopBar";
import { Footer } from "./components/Footer";
import { LivingScene } from "./components/LivingScene";
import { Weather } from "./components/Weather";
import { Toasts } from "./components/Toasts";
import { ErrorBoundary } from "./components/ErrorBoundary";
import { Loading } from "./components/Loading";
import { useSettings } from "./context/SettingsContext";
import { useGrowthMilestones } from "./hooks/useGrowthMilestones";

const Home = lazy(() => import("./scenes/Home"));
const Arcade = lazy(() => import("./scenes/Arcade"));
const GameShell = lazy(() => import("./scenes/GameShell"));
const Garden = lazy(() => import("./scenes/Garden"));
const You = lazy(() => import("./scenes/You"));
const Companion = lazy(() => import("./scenes/Companion"));
const Tree = lazy(() => import("./scenes/Tree"));
const Journey = lazy(() => import("./scenes/Journey"));
const NotFound = lazy(() => import("./scenes/NotFound"));
const VibeChecker = lazy(() => import("./scenes/VibeChecker"));

export default function App() {
  const { weather, time } = useSettings();
  useGrowthMilestones();
  return (
    <div className={`min-h-screen flex flex-col text-ink ${time === "night" ? "theme-night" : ""}`}>
      <LivingScene />
      <Weather kind={weather} />
      <Toasts />
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:absolute focus:z-[90] focus:top-2 focus:left-2 focus:bg-cream focus:border-4 focus:border-ink focus:px-3 focus:py-2 font-pixel text-[0.6rem]"
      >
        Skip to content
      </a>
      <TopBar />
      <main id="main" className="relative z-10 flex-1">
        <ErrorBoundary>
          <Suspense fallback={<Loading />}>
            <Routes>
              <Route path="/" element={<Home />} />
              <Route path="/play" element={<Arcade />} />
              <Route path="/play/:gameId" element={<GameShell />} />
              <Route path="/garden" element={<Garden />} />
              <Route path="/companion" element={<Companion />} />
              <Route path="/tree" element={<Tree />} />
              <Route path="/journey" element={<Journey />} />
              <Route path="/you" element={<You />} />
              <Route path="/vibe" element={<VibeChecker />} />
              <Route path="*" element={<NotFound />} />
            </Routes>
          </Suspense>
        </ErrorBoundary>
      </main>
      <Footer />
    </div>
  );
}
