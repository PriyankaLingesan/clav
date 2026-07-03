import { useState, useMemo, useEffect } from "react";
import { Link } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { useSave } from "@/context/SaveContext";
import { useSettings } from "@/context/SettingsContext";
import { playVibePreview } from "@/engine/audio";
import { GAMES, suggestForMood, MOOD_LABELS, MOOD_EMOJI, type Mood } from "@/data/games";
import { PixelButton } from "@/components/PixelButton";
import { GameCard } from "@/components/GameCard";

interface ScoreState {
  stressed: number;
  anxious: number;
  overwhelmed: number;
  exhausted: number;
  restless: number;
  unfocused: number;
  low: number;
  joyful: number;
  calm: number;
}

const INITIAL_SCORES: ScoreState = {
  stressed: 0,
  anxious: 0,
  overwhelmed: 0,
  exhausted: 0,
  restless: 0,
  unfocused: 0,
  low: 0,
  joyful: 0,
  calm: 0,
};

const PET_FOODS = [
  { id: "juice", label: "Lightning Juice", emoji: "⚡", scores: { restless: 2, joyful: 1 } },
  { id: "pillow", label: "Fluffy Pillow", emoji: "🛏️", scores: { calm: 2, exhausted: 1 } },
  { id: "confetti", label: "Confetti Sprinkles", emoji: "🎉", scores: { restless: 1, joyful: 2 } },
  { id: "water", label: "Fresh Rainwater", emoji: "💧", scores: { calm: 1, unfocused: 2 } },
];

const SNACKS = [
  { id: "tea", label: "Warm Tea", emoji: "🍵", scores: { calm: 3 } },
  { id: "icecream", label: "Ice Cream", emoji: "🍦", scores: { joyful: 2, calm: 1 } },
  { id: "chips", label: "Chips", emoji: "🌶️", scores: { stressed: 3 } },
  { id: "candy", label: "Candy", emoji: "🍭", scores: { joyful: 3 } },
  { id: "coffee", label: "Coffee", emoji: "☕", scores: { restless: 3, unfocused: 1 } },
  { id: "bread", label: "Bread", emoji: "🍞", scores: { calm: 3 } },
];

const DESTINATIONS = [
  { id: "fort", label: "Blanket Fort", emoji: "⛺", scores: { calm: 3, exhausted: 1 } },
  { id: "desk", label: "Messy Desk", emoji: "📁", scores: { overwhelmed: 3, unfocused: 1 } },
  { id: "beach", label: "Empty Beach", emoji: "🌊", scores: { calm: 3 } },
  { id: "arcade", label: "Arcade Hall", emoji: "👾", scores: { joyful: 3, restless: 2 } },
];

const SOUNDS = [
  { id: "cat_purr", label: "Cat purr", emoji: "🐱", file: "cat_purr", scores: { calm: 2 } },
  { id: "fire_crackle", label: "Fire crackle", emoji: "🔥", file: "fire_crackle", scores: { calm: 2, exhausted: 1 } },
  { id: "arcade_beeps", label: "Arcade beeps", emoji: "👾", file: "arcade_beeps", scores: { joyful: 2, restless: 2 } },
  { id: "rain", label: "Rain", emoji: "🌧️", file: "rain", scores: { calm: 2, low: 1 } },
];

const COLORS = [
  { name: "Dark Purple", hex: "#3a2b58", key: "purple" },
  { name: "Sunny Yellow", hex: "#f7d36b", key: "yellow" },
  { name: "Soft Red", hex: "#d96c8b", key: "red" },
  { name: "Deep Blue", hex: "#1a1730", key: "blue" },
  { name: "Meadow Green", hex: "#7bb661", key: "green" },
  { name: "Sunset Orange", hex: "#f5a97f", key: "orange" },
  { name: "Slate Grey", hex: "#5c4433", key: "grey" },
  { name: "Blossom Pink", hex: "#ffd9e6", key: "pink" },
];

const SHAPES = [
  { name: "Circle", emoji: "●", key: "circle" },
  { name: "Zigzag", emoji: "⚡", key: "zigzag" },
  { name: "Spiral", emoji: "🌀", key: "spiral" },
  { name: "Star", emoji: "★", key: "star" },
  { name: "Blob", emoji: "☁", key: "blob" },
];

const VENT_KEYWORDS: { keys: string[]; mood: keyof ScoreState }[] = [
  { keys: ["sad", "low", "cry", "lonely", "hurt", "blue", "bad"], mood: "low" },
  { keys: ["tired", "sleep", "exhaust", "drain", "worn", "burn"], mood: "exhausted" },
  { keys: ["stress", "mad", "work", "hate", "fight", "tense"], mood: "stressed" },
  { keys: ["anx", "fear", "scare", "worry", "panic", "shak"], mood: "anxious" },
  { keys: ["mess", "bored", "antsy", "fidget", "restles"], mood: "restless" },
  { keys: ["focus", "think", "mind", "fog", "scatter"], mood: "unfocused" },
  { keys: ["happy", "good", "excited", "joy", "smile", "great"], mood: "joyful" },
  { keys: ["calm", "relax", "quiet", "breathe", "peace", "soft"], mood: "calm" },
];

const PetSVG = ({ state }: { state: "idle" | "juice" | "pillow" | "confetti" | "water" }) => {
  const getBodyColor = () => {
    switch (state) {
      case "juice": return "#f5a97f";
      case "pillow": return "#7cc2f0";
      case "confetti": return "#f7d36b";
      case "water": return "#a7f3d0";
      default: return "#7bb661";
    }
  };

  const getPlatesColor = () => {
    switch (state) {
      case "juice": return "#d96c8b";
      case "pillow": return "#3a2b58";
      case "confetti": return "#f5a97f";
      case "water": return "#f7d36b";
      default: return "#f7d36b";
    }
  };

  return (
    <svg viewBox="0 0 120 120" className="w-36 h-36 select-none drop-shadow-md">
      {/* Shadow */}
      <ellipse cx="65" cy="108" rx="40" ry="7" fill="#1a1a1a" opacity="0.15" />
      
      {/* 6 back plates sits behind the body outline */}
      {[
        { cx: 27, cy: 82, r: 8.5 },
        { cx: 22, cy: 68, r: 9.5 },
        { cx: 21, cy: 52, r: 10 },
        { cx: 27, cy: 37, r: 10 },
        { cx: 40, cy: 26, r: 10 },
        { cx: 58, cy: 23, r: 10 }
      ].map((p, index) => (
        <circle
          key={index}
          cx={p.cx}
          cy={p.cy}
          r={p.r}
          fill={getPlatesColor()}
          stroke="#1a1a1a"
          strokeWidth="4.5"
        />
      ))}

      {/* Main Cute Dino Dragon body outline */}
      <path
        d="M 22,86 
           C 14,86 8,82 13,76 
           C 18,70 28,68 34,60 
           C 36,36 50,23 74,23 
           C 96,23 106,44 104,72 
           C 102,94 88,103 66,103 
           C 44,103 33,96 22,86 Z"
        fill={getBodyColor()}
        stroke="#1a1a1a"
        strokeWidth="4.5"
        strokeLinejoin="round"
      />

      {/* Cream white/parchment belly overlay */}
      <ellipse cx="78" cy="84" rx="21" ry="17" fill="#fff8e8" stroke="#1a1a1a" strokeWidth="4.5" />

      {/* Hands/Claws on top of the belly */}
      {state === "juice" ? (
        <>
          <path d="M 52,72 Q 47,68 53,64" fill="none" stroke="#1a1a1a" strokeWidth="4" strokeLinecap="round" />
          <path d="M 94,72 Q 99,68 93,64" fill="none" stroke="#1a1a1a" strokeWidth="4" strokeLinecap="round" />
        </>
      ) : (
        <>
          <path d="M 54,78 C 50,78 48,82 53,84" fill="none" stroke="#1a1a1a" strokeWidth="4" strokeLinecap="round" />
          <path d="M 93,78 C 97,78 99,82 94,84" fill="none" stroke="#1a1a1a" strokeWidth="4" strokeLinecap="round" />
        </>
      )}

      {/* Tiny sitting feet at the bottom */}
      <ellipse cx="48" cy="99" rx="8" ry="5" fill={getBodyColor()} stroke="#1a1a1a" strokeWidth="4.5" />
      <ellipse cx="94" cy="99" rx="8" ry="5" fill={getBodyColor()} stroke="#1a1a1a" strokeWidth="4.5" />

      {/* Face details (eyes & mouth & cheeks) */}
      {state === "pillow" ? (
        <>
          <path d="M 52,60 Q 59,66 62,60" fill="none" stroke="#1a1a1a" strokeWidth="4" strokeLinecap="round" />
          <path d="M 82,60 Q 89,66 92,60" fill="none" stroke="#1a1a1a" strokeWidth="4" strokeLinecap="round" />
        </>
      ) : state === "juice" ? (
        <>
          <path d="M 57,53 L 60,58 L 65,58 L 61,61 L 63,66 L 57,63 L 51,66 L 53,61 L 49,58 L 54,58 Z" fill="#fff" stroke="#1a1a1a" strokeWidth="1.5" />
          <path d="M 87,53 L 90,58 L 95,58 L 91,61 L 93,66 L 87,63 L 81,66 L 83,61 L 79,58 L 84,58 Z" fill="#fff" stroke="#1a1a1a" strokeWidth="1.5" />
        </>
      ) : state === "confetti" ? (
        <>
          <path d="M 52,62 Q 57,56 62,62" fill="none" stroke="#1a1a1a" strokeWidth="4" strokeLinecap="round" />
          <circle cx="87" cy="60" r="7.5" fill="#1a1a1a" />
          <circle cx="85" cy="57" r="2.5" fill="#fff" />
        </>
      ) : state === "water" ? (
        <>
          <path d="M 50,62 L 57,55 L 64,62" fill="none" stroke="#1a1a1a" strokeWidth="4.5" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M 80,62 L 87,55 L 94,62" fill="none" stroke="#1a1a1a" strokeWidth="4.5" strokeLinecap="round" strokeLinejoin="round" />
        </>
      ) : (
        <>
          <circle cx="57" cy="60" r="7.5" fill="#1a1a1a" />
          <circle cx="55" cy="57" r="2.5" fill="#fff" />
          <circle cx="87" cy="60" r="7.5" fill="#1a1a1a" />
          <circle cx="85" cy="57" r="2.5" fill="#fff" />
        </>
      )}

      {/* Rosy blush cheeks */}
      <ellipse cx="46" cy="68" rx="6" ry="3.5" fill="#d96c8b" opacity="0.6" />
      <ellipse cx="96" cy="68" rx="6" ry="3.5" fill="#d96c8b" opacity="0.6" />

      {/* Mouth based on state (featuring tiny white teeth!) */}
      {state === "juice" ? (
        <circle cx="72" cy="71" r="5" fill="#1a1a1a" />
      ) : state === "pillow" ? (
        <path d="M 68,70 Q 72,73 76,70" fill="none" stroke="#1a1a1a" strokeWidth="3.5" strokeLinecap="round" />
      ) : state === "confetti" ? (
        <>
          <path d="M 64,68 C 64,80 80,80 80,68 Z" fill="#d96c8b" stroke="#1a1a1a" strokeWidth="3" />
          <path d="M 69,74 C 69,77 75,77 75,74 Z" fill="#ffd9e6" />
          <rect x="68" y="68" width="2.5" height="2" fill="#fff" />
          <rect x="74" y="68" width="2.5" height="2" fill="#fff" />
        </>
      ) : state === "water" ? (
        <circle cx="72" cy="70" r="3.5" fill="none" stroke="#1a1a1a" strokeWidth="3.5" />
      ) : (
        <>
          <path d="M 66,69 Q 72,73 72,69 Q 72,73 78,69" fill="none" stroke="#1a1a1a" strokeWidth="3.5" strokeLinecap="round" />
          <rect x="68.5" y="69" width="2.5" height="2.5" fill="#fff" stroke="#1a1a1a" strokeWidth="1" />
          <rect x="73.5" y="69" width="2.5" height="2.5" fill="#fff" stroke="#1a1a1a" strokeWidth="1" />
        </>
      )}

      {/* Particles */}
      {state === "pillow" && (
        <g>
          <text x="96" y="32" fontFamily="VT323" fontSize="16" fill="#1a1a1a" fontWeight="bold">z</text>
          <text x="106" y="22" fontFamily="VT323" fontSize="22" fill="#1a1a1a" fontWeight="bold">Z</text>
        </g>
      )}

      {state === "confetti" && (
        <g>
          <circle cx="15" cy="40" r="3" fill="#d96c8b" />
          <circle cx="108" cy="42" r="2.5" fill="#7bb661" />
          <circle cx="20" cy="80" r="2" fill="#f7d36b" />
          <circle cx="102" cy="80" r="3.5" fill="#f5a97f" />
        </g>
      )}

      {state === "water" && (
        <g>
          <circle cx="15" cy="40" r="4" fill="none" stroke="#1a1a1a" strokeWidth="2" />
          <circle cx="108" cy="45" r="3" fill="none" stroke="#1a1a1a" strokeWidth="1.5" />
          <circle cx="50" cy="15" r="3.5" fill="none" stroke="#1a1a1a" strokeWidth="2" />
        </g>
      )}

      {state === "juice" && (
        <g>
          <path d="M 12,35 L 20,40 L 15,48" fill="none" stroke="#f7d36b" strokeWidth="3" strokeLinecap="round" />
          <path d="M 108,35 L 100,40 L 105,48" fill="none" stroke="#f7d36b" strokeWidth="3" strokeLinecap="round" />
        </g>
      )}
    </svg>
  );
};

export default function VibeChecker({ onMoodSelect }: { onMoodSelect?: (mood: Mood) => void }) {
  const { level, logMood } = useSave();
  const { sfx } = useSettings();

  const [step, setStep] = useState(0);
  const [scores, setScores] = useState<ScoreState>(INITIAL_SCORES);
  const [hasInteracted, setHasInteracted] = useState(false);
  const [showRecommendations, setShowRecommendations] = useState(false);
  const [vibeLogged, setVibeLogged] = useState(false);
  const [calculatedVibe, setCalculatedVibe] = useState<Mood>("exhausted");

  // Interaction selections states
  const [petFood, setPetFood] = useState<string | null>(null);
  const [petFeedingState, setPetFeedingState] = useState<"idle" | "juice" | "pillow" | "confetti" | "water">("idle");
  const [snack, setSnack] = useState<string | null>(null);
  const [color, setColor] = useState<string | null>(null);
  const [shape, setShape] = useState<string | null>(null);
  const [destination, setDestination] = useState<string | null>(null);
  const [sound, setSound] = useState<string | null>(null);
  const [ventText, setVentText] = useState<string>("");

  const triggerSelection = (mods: Partial<ScoreState>, forcedVibe?: keyof ScoreState) => {
    if (hasInteracted) return; // run once
    setHasInteracted(true);
    
    // Apply score modifiers
    const newScores = { ...scores };
    Object.entries(mods).forEach(([k, v]) => {
      const key = k as keyof ScoreState;
      newScores[key] = (newScores[key] ?? 0) + (v ?? 0);
    });
    setScores(newScores);

    // Compute mood and advance directly to recommendations
    let maxMood: keyof ScoreState = forcedVibe || "calm";
    let maxVal = -1;
    Object.entries(newScores).forEach(([m, v]) => {
      if (v > maxVal) {
        maxVal = v;
        maxMood = m as keyof ScoreState;
      }
    });

    // Map to valid log Mood tag without defaults skewing to worn out
    let logMoodTag: Mood = "exhausted";
    if (maxMood === "calm") logMoodTag = "exhausted";
    else if (maxMood === "joyful") logMoodTag = "restless";
    else logMoodTag = maxMood as Mood;

    setCalculatedVibe(logMoodTag);
    onMoodSelect?.(logMoodTag);
    setShowRecommendations(true);
    setStep(6); // step 6 is recommendations
  };

  const handleNext = () => {
    sfx("click");
    setStep((s) => s + 1);
  };

  const handlePrev = () => {
    sfx("back");
    setStep((s) => Math.max(0, s - 1));
  };

  const playPreviewAudio = (file: string) => {
    const fallbackMap: Record<string, "lofi" | "rain" | "8bit" | "piano" | "cat_purr" | "fire_crackle"> = {
      cat_purr: "cat_purr",
      fire_crackle: "fire_crackle",
      arcade_beeps: "8bit",
      rain: "rain"
    };

    const type = fallbackMap[file] || "piano";

    // Play synthesized live audio immediately so the user hears sound regardless of missing files
    try {
      playVibePreview(type);
    } catch (synthErr) {
      console.log("Synthesizer preview failed:", synthErr);
    }

    // Attempt standard HTML5 Audio playback in parallel
    try {
      const audio = new Audio(`/assets/audio/${file}.mp3`);
      audio.volume = 0.5;
      audio.play().catch((err) => console.log("Audio file play deferred or failed:", err));
    } catch (e) {
      console.log("Audio preview file trigger error:", e);
    }
  };

  const handleVentSubmit = (text: string) => {
    setVentText(text);
    const textScores = { ...INITIAL_SCORES };
    const lower = text.toLowerCase();
    VENT_KEYWORDS.forEach(({ keys, mood }) => {
      if (keys.some((k) => lower.includes(k))) {
        textScores[mood] += 3;
      }
    });
    triggerSelection(textScores);
  };

  // Consume states to satisfy TS unused checks
  useEffect(() => {
    if (import.meta.env.DEV) {
      console.log("Vibe selections:", { petFood, snack, color, shape, destination, sound });
    }
  }, [petFood, snack, color, shape, destination, sound]);

  // Final recommendations computed data
  const recommendation = useMemo(() => {
    if (!showRecommendations) return null;
    
    // Balanced valence recommendation checks
    let displayLabel = "Gentle & Floating";
    let emoji = "🍃";
    let games = suggestForMood("overwhelmed", level);
    const isUnclear = calculatedVibe === "exhausted" && Object.values(scores).every(v => v === 0);

    if (scores.joyful > scores.exhausted && scores.joyful >= scores.stressed) {
      // Warm & Joyful path - loads high-valence games
      displayLabel = "Warm & Joyful";
      emoji = "☀️";
      games = suggestForMood("restless", level);
    } else if (scores.calm > scores.stressed && scores.calm >= scores.low) {
      // Gentle & Floating path - loads calming games
      displayLabel = "Gentle & Floating";
      emoji = "🍃";
      games = suggestForMood("overwhelmed", level);
    } else {
      displayLabel = MOOD_LABELS[calculatedVibe] || "Gentle & Floating";
      emoji = MOOD_EMOJI[calculatedVibe] || "🍃";
      games = suggestForMood(calculatedVibe, level);
    }

    return {
      vibeKey: calculatedVibe,
      displayLabel,
      emoji,
      logMoodTag: calculatedVibe,
      isUnclear,
      games: games.length > 0 ? games : [GAMES[0], GAMES[2], GAMES[3]],
    };
  }, [showRecommendations, calculatedVibe, scores, level]);

  const saveVibeCheckin = () => {
    if (!recommendation) return;
    sfx("success");
    logMood(recommendation.logMoodTag);
    setVibeLogged(true);
  };

  return (
    <div className="max-w-3xl mx-auto px-4 pt-6 pb-24">
      {/* Title */}
      <div className="text-center mb-6">
        <h1 className="font-pixel text-xl text-meadow-deep animate-float" style={{ textShadow: "2px 2px 0 #fff8e8" }}>
          What's your vibe today?
        </h1>
        <p className="text-xl text-ink/80 mt-1">
          Just pick whatever catches your eye.
        </p>
      </div>

      {/* Main card panel */}
      <div className="bg-cream border-4 border-ink p-5 sm:p-7 relative overflow-hidden shadow-pixel-lg">
        
        {/* Exit Button */}
        {step < 6 && (
          <div className="absolute top-3 right-3 z-20">
            <Link to="/play" onClick={() => sfx("back")}>
              <button className="font-pixel text-[0.45rem] px-2.5 py-1.5 border-4 bg-berry text-cream border-bark hover:translate-y-0.5 active:translate-y-1 leading-none shadow-pixel-sm">
                Exit to Arcade ✕
              </button>
            </Link>
          </div>
        )}

        <AnimatePresence mode="wait">
          {/* Step 1: Feed the Pet */}
          {step === 0 && (
            <motion.div
              key="step0"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              className="flex flex-col items-center space-y-6"
            >
              <h2 className="font-pixel text-[0.8rem] text-meadow-deep text-center w-full">Feed Sprout's Friend</h2>
              
              {/* Animated Cute Pet SVG */}
              <motion.div 
                animate={
                  petFeedingState === "pillow" ? { scale: [0.96, 1.04, 0.96] } :
                  petFeedingState !== "idle" ? { scale: [1, 1.12, 1], rotate: [0, 6, -6, 0] } :
                  { y: [0, -4, 0] }
                }
                transition={
                  petFeedingState === "pillow" ? { repeat: Infinity, duration: 2.2 } :
                  petFeedingState !== "idle" ? { duration: 0.5 } :
                  { repeat: Infinity, duration: 1.8 }
                }
                className="w-36 h-36 flex items-center justify-center"
              >
                <PetSVG state={petFeedingState} />
              </motion.div>

              <div className="grid grid-cols-2 gap-3 w-full max-w-sm">
                {PET_FOODS.map((f) => (
                  <button
                    key={f.id}
                    onMouseEnter={() => {
                      if (f.id === "pillow") setPetFeedingState("pillow");
                      else if (f.id === "juice") setPetFeedingState("juice");
                      else if (f.id === "confetti") setPetFeedingState("confetti");
                      else if (f.id === "water") setPetFeedingState("water");
                    }}
                    onMouseLeave={() => setPetFeedingState("idle")}
                    onClick={() => {
                      sfx("click");
                      setPetFood(f.id);
                      setScores((prev) => {
                        const next = { ...prev };
                        Object.entries(f.scores).forEach(([k, v]) => {
                          next[k as keyof ScoreState] += v;
                        });
                        return next;
                      });
                      handleNext();
                    }}
                    className="flex items-center justify-center gap-1.5 p-2 border-4 bg-cream border-ink hover:-translate-y-0.5 active:translate-y-0 text-left font-pixel text-[0.5rem] shadow-pixel-sm"
                  >
                    <span className="text-xl select-none">{f.emoji}</span>
                    <span>{f.label}</span>
                  </button>
                ))}
              </div>
            </motion.div>
          )}

          {/* Step 2: Grab a Snack */}
          {step === 1 && (
            <motion.div
              key="step1"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              className="space-y-5"
            >
              <h2 className="font-pixel text-[0.8rem] text-meadow-deep w-full text-center">Grab a Snack</h2>
              <p className="text-xl text-ink/85 text-center">
                Craving comfort food? Select a snack to change your energy:
              </p>

              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                {SNACKS.map((s) => (
                  <button
                    key={s.id}
                    onClick={() => {
                      sfx("click");
                      setSnack(s.id);
                      setScores((prev) => {
                        const next = { ...prev };
                        Object.entries(s.scores).forEach(([k, v]) => {
                          next[k as keyof ScoreState] += v;
                        });
                        return next;
                      });
                      handleNext();
                    }}
                    className="flex flex-col items-center justify-center p-3 border-4 bg-cream border-ink hover:-translate-y-0.5 active:translate-y-0 text-center shadow-pixel-sm"
                  >
                    <span className="text-3xl select-none mb-2">{s.emoji}</span>
                    <span className="font-pixel text-[0.5rem] text-ink block leading-none">{s.label}</span>
                  </button>
                ))}
              </div>

              <div className="flex justify-between pt-4">
                <PixelButton size="sm" variant="ghost" onClick={handlePrev}>Back</PixelButton>
                <PixelButton size="sm" onClick={handleNext}>Skip</PixelButton>
              </div>
            </motion.div>
          )}

          {/* Step 3: Color & Shape Picker */}
          {step === 2 && (
            <motion.div
              key="step2"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              className="space-y-5"
            >
              <h2 className="font-pixel text-[0.8rem] text-meadow-deep">Color & Shape Picker</h2>
              <p className="text-xl text-ink/85">
                Select one color and one shape:
              </p>

              {/* Colors */}
              <div>
                <p className="font-pixel text-[0.5rem] mb-2 text-ink/65">1. select color</p>
                <div className="grid grid-cols-8 gap-2">
                  {COLORS.map((c) => (
                    <button
                      key={c.key}
                      onClick={() => {
                        sfx("hover");
                        setColor(c.key);
                      }}
                      title={c.name}
                      className={`w-10 h-10 border-4 border-ink shadow-pixel-sm rounded-sm ${
                        color === c.key ? "scale-110 ring-2 ring-meadow" : ""
                      }`}
                      style={{ backgroundColor: c.hex }}
                    />
                  ))}
                </div>
              </div>

              {/* Shapes */}
              <div className="pt-2">
                <p className="font-pixel text-[0.5rem] mb-2 text-ink/65">2. select shape</p>
                <div className="flex gap-2.5">
                  {SHAPES.map((s) => (
                    <button
                      key={s.key}
                      onClick={() => {
                        sfx("hover");
                        setShape(s.key);
                      }}
                      className={`w-12 h-12 border-4 border-ink text-2xl grid place-items-center shadow-pixel-sm ${
                        shape === s.key ? "bg-sun" : "bg-parchment"
                      }`}
                    >
                      <span aria-hidden className="select-none">{s.emoji}</span>
                    </button>
                  ))}
                </div>
              </div>

              <div className="flex justify-between pt-4">
                <PixelButton size="sm" variant="ghost" onClick={handlePrev}>Back</PixelButton>
                <PixelButton size="sm" disabled={!color || !shape} onClick={() => {
                  const mods: Partial<ScoreState> = {};
                  if (color === "red") mods.stressed = (mods.stressed ?? 0) + 1;
                  if (color === "blue") mods.low = (mods.low ?? 0) + 1;
                  if (color === "grey") mods.exhausted = (mods.exhausted ?? 0) + 1;
                  if (color === "purple") mods.overwhelmed = (mods.overwhelmed ?? 0) + 1;
                  if (color === "yellow") mods.joyful = (mods.joyful ?? 0) + 2;
                  if (color === "green") mods.calm = (mods.calm ?? 0) + 2;

                  if (shape === "zigzag") mods.stressed = (mods.stressed ?? 0) + 1;
                  if (shape === "spiral") mods.overwhelmed = (mods.overwhelmed ?? 0) + 1;
                  if (shape === "blob") mods.low = (mods.low ?? 0) + 1;
                  if (shape === "star") mods.joyful = (mods.joyful ?? 0) + 2;

                  setScores((prev) => {
                    const next = { ...prev };
                    Object.entries(mods).forEach(([k, v]) => {
                      next[k as keyof ScoreState] += v;
                    });
                    return next;
                  });
                  handleNext();
                }}>
                  Next
                </PixelButton>
              </div>
            </motion.div>
          )}

          {/* Step 4: A Place You Wanna Be */}
          {step === 3 && (
            <motion.div
              key="step3"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              className="space-y-5"
            >
              <h2 className="font-pixel text-[0.8rem] text-meadow-deep">Choose A Place</h2>
              
              <div className="grid grid-cols-2 gap-4">
                {DESTINATIONS.map((d) => (
                  <button
                    key={d.id}
                    onClick={() => {
                      sfx("click");
                      setDestination(d.id);
                      setScores((prev) => {
                        const next = { ...prev };
                        Object.entries(d.scores).forEach(([k, v]) => {
                          next[k as keyof ScoreState] += v;
                        });
                        return next;
                      });
                      handleNext();
                    }}
                    className={`flex flex-col p-1.5 border-4 bg-cream border-ink hover:-translate-y-0.5 active:translate-y-0 text-center shadow-pixel-sm ${
                      destination === d.id ? "bg-sun" : ""
                    }`}
                  >
                    {d.id === "fort" && (
                      <svg viewBox="0 0 100 80" className="w-full h-24 mb-2">
                        <rect width="100" height="80" fill="#1a1730" />
                        <circle cx="15" cy="15" r="1.5" fill="#f7d36b" />
                        <circle cx="85" cy="20" r="1.5" fill="#f7d36b" />
                        <polygon points="50,15 15,70 85,70" fill="#fdeede" stroke="#1a1a1a" strokeWidth="3" />
                        <polygon points="50,15 40,70 60,70" fill="#f5a97f" stroke="#1a1a1a" strokeWidth="2" />
                        <rect y="70" width="100" height="10" fill="#5c4433" />
                      </svg>
                    )}
                    {d.id === "desk" && (
                      <svg viewBox="0 0 100 80" className="w-full h-24 mb-2">
                        <rect width="100" height="80" fill="#f3e6f2" />
                        <rect x="35" y="20" width="30" height="20" rx="2" fill="#fff" stroke="#1a1a1a" strokeWidth="3" />
                        <rect x="47" y="40" width="6" height="10" fill="#5c4433" />
                        <line x1="40" y1="50" x2="60" y2="50" stroke="#1a1a1a" strokeWidth="3" />
                        <rect x="15" y="45" width="15" height="10" transform="rotate(-15)" fill="#fff" stroke="#1a1a1a" strokeWidth="2" />
                        <rect x="70" y="42" width="15" height="10" transform="rotate(10)" fill="#fff" stroke="#1a1a1a" strokeWidth="2" />
                        <line x1="5" y1="52" x2="95" y2="52" stroke="#1a1a1a" strokeWidth="3" />
                      </svg>
                    )}
                    {d.id === "beach" && (
                      <svg viewBox="0 0 100 80" className="w-full h-24 mb-2">
                        <rect width="100" height="50" fill="#ffd9e6" />
                        <circle cx="50" cy="45" r="18" fill="#f7d36b" />
                        <rect y="45" width="100" height="35" fill="#1a1730" />
                        <path d="M 0 45 Q 25 40 50 45 T 100 45" fill="none" stroke="#e2eef7" strokeWidth="2" />
                        <path d="M 0 65 Q 50 55 100 65 L 100 80 L 0 80 Z" fill="#fdeede" />
                      </svg>
                    )}
                    {d.id === "arcade" && (
                      <svg viewBox="0 0 100 80" className="w-full h-24 mb-2">
                        <rect width="100" height="80" fill="#1a1730" />
                        <circle cx="50" cy="40" r="30" fill="none" stroke="#d96c8b" strokeWidth="4" opacity="0.3" />
                        <rect x="35" y="15" width="30" height="50" rx="3" fill="#3a2b58" stroke="#f7d36b" strokeWidth="3" />
                        <rect x="40" y="22" width="20" height="15" fill="#1a1a1a" stroke="#d96c8b" strokeWidth="2" />
                        <circle cx="45" cy="30" r="2" fill="#7bb661" />
                        <circle cx="45" cy="48" r="2" fill="#ffd9e6" />
                        <circle cx="55" cy="48" r="2" fill="#ffd9e6" />
                      </svg>
                    )}

                    <span className="font-pixel text-[0.55rem] text-ink block mt-1 leading-none">{d.label}</span>
                  </button>
                ))}
              </div>

              <div className="flex justify-between pt-4">
                <PixelButton size="sm" variant="ghost" onClick={handlePrev}>Back</PixelButton>
                <PixelButton size="sm" onClick={handleNext}>Skip</PixelButton>
              </div>
            </motion.div>
          )}

          {/* Step 5: Tap the Sound */}
          {step === 4 && (
            <motion.div
              key="step4"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              className="space-y-5"
            >
              <h2 className="font-pixel text-[0.8rem] text-meadow-deep">Soundtrack Preview</h2>
              <p className="text-xl text-ink/85">
                Click anywhere on a card to select and advance, or play a preview:
              </p>

              <div className="grid grid-cols-2 gap-3">
                {SOUNDS.map((opt) => (
                  <div
                    key={opt.id}
                    onClick={() => {
                      sfx("click");
                      setSound(opt.file);
                      setScores((prev) => {
                        const next = { ...prev };
                        Object.entries(opt.scores).forEach(([k, v]) => {
                          next[k as keyof ScoreState] += v;
                        });
                        return next;
                      });
                      handleNext();
                    }}
                    className={`p-3 border-4 border-ink shadow-pixel-sm flex items-center justify-between gap-2 cursor-pointer transition-all duration-200 hover:-translate-y-0.5 active:translate-y-0 ${
                      sound === opt.file ? "bg-sun" : "bg-cream hover:bg-cream/80"
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <span className="text-3xl select-none" aria-hidden>{opt.emoji}</span>
                      <div className="min-w-0">
                        <span className="font-pixel text-[0.55rem] block text-ink">{opt.label}</span>
                        <span className="text-base text-ink/50 block leading-none mt-1">
                          {sound === opt.file ? "selected" : "click to select"}
                        </span>
                      </div>
                    </div>
                    
                    {/* Audio Preview ONLY button (stops propagation to parent click) */}
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        playPreviewAudio(opt.file);
                      }}
                      className="w-10 h-10 border-4 border-ink bg-cream hover:bg-cream/80 text-lg flex items-center justify-center shadow-pixel-xs active:translate-y-0.5"
                      title="Play Preview"
                      aria-label={`Play preview for ${opt.label}`}
                    >
                      🔊
                    </button>
                  </div>
                ))}
              </div>

              <div className="flex justify-between pt-4">
                <PixelButton size="sm" variant="ghost" onClick={handlePrev}>Back</PixelButton>
                <PixelButton size="sm" onClick={handleNext}>Skip</PixelButton>
              </div>
            </motion.div>
          )}

          {/* Step 6: The Vent Box */}
          {step === 5 && (
            <motion.div
              key="step5"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              className="space-y-5"
            >
              <h2 className="font-pixel text-[0.8rem] text-meadow-deep">Express Yourself</h2>
              <p className="text-xl text-ink/85">
                Vent your mind or leave it empty to skip:
              </p>

              <textarea
                value={ventText}
                onChange={(e) => setVentText(e.target.value.slice(0, 100))}
                onKeyDown={(e) => {
                  if (e.key === "Enter" && !e.shiftKey) {
                    e.preventDefault();
                    handleVentSubmit(ventText);
                  }
                }}
                rows={2}
                placeholder="3 words or skip... we don't judge."
                className="w-full bg-cream border-4 border-ink p-3 text-lg resize-none focus:outline-none"
              />

              <div className="flex justify-between pt-4">
                <PixelButton size="sm" variant="ghost" onClick={handlePrev}>Back</PixelButton>
                <PixelButton
                  size="sm"
                  onClick={() => handleVentSubmit(ventText)}
                >
                  Show My Vibe ✨
                </PixelButton>
              </div>
            </motion.div>
          )}

          {/* Recommendations view (Step 6) */}
          {step === 6 && recommendation && (
            <motion.div
              key="recommendations"
              initial={{ opacity: 0, scale: 0.96 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0 }}
              className="space-y-6 pt-2"
            >
              <div className="bg-parchment border-4 border-ink p-4 text-center">
                <span className="text-5xl inline-block animate-bob select-none" aria-hidden>
                  {recommendation.emoji}
                </span>
                <h2 className="font-pixel text-[0.95rem] text-meadow-deep mt-2">
                  vibe: {recommendation.displayLabel}
                </h2>
                <p className="text-lg text-ink/75 mt-1">
                  {recommendation.isUnclear
                    ? "We've custom selected a balanced, gentle routine to lift your day."
                    : `We've tailored a custom playlist of games to suit your exact vibe.`}
                </p>
                
                {/* Save check-in button */}
                <div className="mt-4">
                  <PixelButton
                    size="sm"
                    variant={vibeLogged ? "ghost" : "primary"}
                    disabled={vibeLogged}
                    onClick={saveVibeCheckin}
                  >
                    {vibeLogged ? "Vibe saved to journal ✓" : "Save vibe check-in (+4 XP) 📂"}
                  </PixelButton>
                </div>
              </div>

              <div>
                <h3 className="font-pixel text-[0.65rem] mb-3 text-ink">unlocked games for you:</h3>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  {recommendation.games.map((g, i) => (
                    <GameCard key={g.id} game={g} index={i} />
                  ))}
                </div>
              </div>

              {/* Quick actions */}
              <div className="grid grid-cols-2 gap-3 pt-2">
                <Link to="/play" onClick={() => sfx("click")}>
                  <button className="w-full p-3 font-pixel text-[0.55rem] border-4 bg-cream border-ink hover:-translate-y-0.5 active:translate-y-0 text-center">
                    Browse Arcade
                  </button>
                </Link>
                <Link to="/companion" onClick={() => sfx("click")}>
                  <button className="w-full p-3 font-pixel text-[0.55rem] border-4 bg-meadow text-cream border-meadow-deep hover:-translate-y-0.5 active:translate-y-0 text-center">
                    Talk to Sprout 🌱
                  </button>
                </Link>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
