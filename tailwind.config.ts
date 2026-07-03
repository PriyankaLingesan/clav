import type { Config } from "tailwindcss";

/**
 * clav pixel theme.
 * A cozy Stardew/Animal-Crossing palette — warm parchment, meadow greens,
 * soft skies, sunset peach. No neon, no glass, no modern gradients.
 */
export default {
  content: ["./index.html", "./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        parchment: "#fbf3df",
        cream: "#fff8e8",
        ink: "#3a2e2a",
        meadow: {
          DEFAULT: "#7bb661",
          dark: "#4f8a44",
          deep: "#356b34",
          light: "#a8d68a",
        },
        sky: {
          DEFAULT: "#9bd3e8",
          deep: "#5fa9d6",
          dusk: "#b98ec7",
        },
        peach: "#f5a97f",
        sun: "#f7d36b",
        berry: "#d96c8b",
        soil: "#8a6244",
        bark: "#5c4433",
        night: {
          DEFAULT: "#2b2545",
          deep: "#1a1730",
          star: "#cfd8ff",
        },
        wood: {
          DEFAULT: "#caa472",
          dark: "#a07d4f",
          light: "#e6cfa3",
        },
      },
      fontFamily: {
        pixel: ['"Press Start 2P"', "monospace"],
        body: ['"VT323"', "monospace"],
      },
      boxShadow: {
        pixel: "4px 4px 0 0 rgba(58,46,42,0.85)",
        "pixel-sm": "2px 2px 0 0 rgba(58,46,42,0.85)",
        "pixel-lg": "6px 6px 0 0 rgba(58,46,42,0.85)",
        "pixel-inset": "inset 3px 3px 0 0 rgba(255,255,255,0.45)",
      },
      keyframes: {
        bob: {
          "0%,100%": { transform: "translateY(0)" },
          "50%": { transform: "translateY(-6px)" },
        },
        sway: {
          "0%,100%": { transform: "rotate(-3deg)" },
          "50%": { transform: "rotate(3deg)" },
        },
        drift: {
          "0%": { transform: "translateX(-10%)" },
          "100%": { transform: "translateX(110vw)" },
        },
        flap: {
          "0%,100%": { transform: "scaleY(1)" },
          "50%": { transform: "scaleY(0.55)" },
        },
        twinkle: {
          "0%,100%": { opacity: "0.25" },
          "50%": { opacity: "1" },
        },
        "pop-in": {
          "0%": { transform: "scale(0)", opacity: "0" },
          "70%": { transform: "scale(1.12)" },
          "100%": { transform: "scale(1)", opacity: "1" },
        },
        "press-down": {
          "0%": { transform: "translateY(0)" },
          "100%": { transform: "translateY(3px)" },
        },
      },
      animation: {
        bob: "bob 3s ease-in-out infinite",
        sway: "sway 4s ease-in-out infinite",
        flap: "flap 0.5s steps(2) infinite",
        twinkle: "twinkle 2.4s ease-in-out infinite",
        "pop-in": "pop-in 0.3s steps(4) forwards",
      },
    },
  },
  plugins: [],
} satisfies Config;
