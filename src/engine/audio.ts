/**
 * clav audio engine.
 *
 * Every sound is synthesized live with the Web Audio API — there are no audio
 * files to download, so the whole site works offline and stays tiny. Sounds are
 * deliberately soft (gentle attack, low gain) to stay cozy rather than arcade-harsh.
 */

type Wave = OscillatorType;

let ctx: AudioContext | null = null;
let master: GainNode | null = null;
let sfxBus: GainNode | null = null;
let musicBus: GainNode | null = null;
let musicStop: (() => void) | null = null;

const state = {
  muted: false,
  sfxVolume: 0.6,
  musicVolume: 0.35,
  musicOn: false,
};

function ensure(): AudioContext | null {
  if (typeof window === "undefined") return null;
  if (!ctx) {
    const AC =
      window.AudioContext || (window as any).webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
    master = ctx.createGain();
    master.gain.value = state.muted ? 0 : 1;
    master.connect(ctx.destination);

    sfxBus = ctx.createGain();
    sfxBus.gain.value = state.sfxVolume;
    sfxBus.connect(master);

    musicBus = ctx.createGain();
    musicBus.gain.value = state.musicVolume;
    musicBus.connect(master);
  }
  if (ctx.state === "suspended") void ctx.resume();
  return ctx;
}

/** Browsers require a user gesture before audio can start. */
export function unlockAudio() {
  ensure();
}

function tone(
  freq: number,
  dur: number,
  opts: {
    type?: Wave;
    gain?: number;
    attack?: number;
    release?: number;
    detune?: number;
    bus?: GainNode | null;
    sweepTo?: number;
  } = {}
) {
  const ac = ensure();
  if (!ac || !sfxBus) return;
  const {
    type = "sine",
    gain = 0.3,
    attack = 0.005,
    release = dur,
    detune = 0,
    bus = sfxBus,
    sweepTo,
  } = opts;

  const osc = ac.createOscillator();
  const g = ac.createGain();
  osc.type = type;
  osc.frequency.value = freq;
  osc.detune.value = detune;
  if (sweepTo) {
    osc.frequency.exponentialRampToValueAtTime(
      Math.max(1, sweepTo),
      ac.currentTime + dur
    );
  }
  const now = ac.currentTime;
  g.gain.setValueAtTime(0.0001, now);
  g.gain.exponentialRampToValueAtTime(gain, now + attack);
  g.gain.exponentialRampToValueAtTime(0.0001, now + attack + release);
  osc.connect(g).connect(bus!);
  osc.start(now);
  osc.stop(now + attack + release + 0.05);
}

function noiseBurst(dur: number, gain = 0.2, hp = 800) {
  const ac = ensure();
  if (!ac || !sfxBus) return;
  const frames = Math.floor(ac.sampleRate * dur);
  const buffer = ac.createBuffer(1, frames, ac.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < frames; i++) {
    data[i] = (Math.random() * 2 - 1) * (1 - i / frames);
  }
  const src = ac.createBufferSource();
  src.buffer = buffer;
  const filter = ac.createBiquadFilter();
  filter.type = "highpass";
  filter.frequency.value = hp;
  const g = ac.createGain();
  g.gain.value = gain;
  src.connect(filter).connect(g).connect(sfxBus);
  src.start();
}

// Pentatonic scale (C major pentatonic) — every combination sounds pleasant.
export const PENTATONIC = [
  261.63, 293.66, 329.63, 392.0, 440.0, 523.25, 587.33, 659.25, 783.99, 880.0,
];

export type SfxName =
  | "hover"
  | "click"
  | "back"
  | "pop"
  | "popBig"
  | "combo"
  | "whack"
  | "chime"
  | "success"
  | "achievement"
  | "sparkle"
  | "splash"
  | "whoosh"
  | "rake"
  | "catch"
  | "place"
  | "error";

const recent: Record<string, number> = {};

export function playSfx(name: SfxName) {
  // light throttle so rapid events don't pile into noise
  const now = performance.now();
  if (recent[name] && now - recent[name] < 18) return;
  recent[name] = now;

  switch (name) {
    case "hover":
      tone(660, 0.06, { type: "square", gain: 0.05 });
      break;
    case "click":
      tone(523.25, 0.08, { type: "square", gain: 0.12 });
      tone(784, 0.08, { type: "square", gain: 0.06, attack: 0.01 });
      break;
    case "back":
      tone(392, 0.1, { type: "square", gain: 0.1, sweepTo: 294 });
      break;
    case "pop":
      tone(700, 0.12, { type: "triangle", gain: 0.18, sweepTo: 1300 });
      noiseBurst(0.05, 0.08, 1200);
      break;
    case "popBig":
      tone(500, 0.18, { type: "triangle", gain: 0.22, sweepTo: 1600 });
      noiseBurst(0.08, 0.12, 900);
      break;
    case "combo":
      tone(880, 0.12, { type: "square", gain: 0.12, sweepTo: 1320 });
      break;
    case "whack":
      tone(180, 0.12, { type: "sine", gain: 0.22, sweepTo: 90 });
      noiseBurst(0.06, 0.1, 400);
      break;
    case "chime":
      tone(880, 0.5, { type: "sine", gain: 0.16 });
      tone(1320, 0.5, { type: "sine", gain: 0.08 });
      break;
    case "success":
      [523.25, 659.25, 783.99].forEach((f, i) =>
        setTimeout(() => tone(f, 0.3, { type: "triangle", gain: 0.16 }), i * 90)
      );
      break;
    case "achievement":
      [523.25, 659.25, 783.99, 1046.5].forEach((f, i) =>
        setTimeout(
          () => tone(f, 0.45, { type: "triangle", gain: 0.18 }),
          i * 110
        )
      );
      break;
    case "sparkle":
      tone(1568, 0.25, { type: "sine", gain: 0.08, sweepTo: 2200 });
      break;
    case "splash":
      noiseBurst(0.25, 0.14, 300);
      tone(220, 0.2, { type: "sine", gain: 0.1, sweepTo: 110 });
      break;
    case "whoosh":
      noiseBurst(0.3, 0.1, 200);
      break;
    case "rake":
      noiseBurst(0.12, 0.05, 1500);
      break;
    case "catch":
      tone(1046.5, 0.18, { type: "sine", gain: 0.14, sweepTo: 1568 });
      break;
    case "place":
      tone(330, 0.12, { type: "triangle", gain: 0.12 });
      break;
    case "error":
      tone(196, 0.18, { type: "square", gain: 0.1, sweepTo: 150 });
      break;
  }
}

/** Play a single soft piano-ish note (used by Pixel Rain Piano & Memory Clouds). */
export function playNote(freq: number, dur = 0.9) {
  tone(freq, dur, { type: "triangle", gain: 0.22, attack: 0.008, release: dur });
  tone(freq * 2, dur * 0.6, { type: "sine", gain: 0.06 });
}

/** Gentle generative ambient pad — slow random pentatonic swells. */
function startMusic() {
  const ac = ensure();
  if (!ac || !musicBus || musicStop) return;
  let alive = true;
  const voices: OscillatorNode[] = [];

  const drone = (freq: number, gain: number) => {
    const osc = ac.createOscillator();
    const g = ac.createGain();
    const lfo = ac.createOscillator();
    const lfoGain = ac.createGain();
    osc.type = "sine";
    osc.frequency.value = freq;
    lfo.frequency.value = 0.08 + Math.random() * 0.1;
    lfoGain.gain.value = gain * 0.6;
    g.gain.value = gain * 0.4;
    lfo.connect(lfoGain).connect(g.gain);
    osc.connect(g).connect(musicBus!);
    osc.start();
    lfo.start();
    voices.push(osc, lfo);
  };
  drone(130.81, 0.12);
  drone(196.0, 0.09);

  const swell = () => {
    if (!alive) return;
    const f = PENTATONIC[Math.floor(Math.random() * PENTATONIC.length)];
    tone(f, 4, {
      type: "sine",
      gain: 0.05,
      attack: 1.5,
      release: 3,
      bus: musicBus,
    });
    setTimeout(swell, 2600 + Math.random() * 2600);
  };
  swell();

  musicStop = () => {
    alive = false;
    voices.forEach((v) => {
      try {
        v.stop();
      } catch {
        /* already stopped */
      }
    });
  };
}

function stopMusic() {
  if (musicStop) {
    musicStop();
    musicStop = null;
  }
}

export function setMusicOn(on: boolean) {
  state.musicOn = on;
  if (on) startMusic();
  else stopMusic();
}

export function setMuted(muted: boolean) {
  state.muted = muted;
  if (master) master.gain.value = muted ? 0 : 1;
}

export function setSfxVolume(v: number) {
  state.sfxVolume = v;
  if (sfxBus) sfxBus.gain.value = v;
}

export function setMusicVolume(v: number) {
  state.musicVolume = v;
  if (musicBus) musicBus.gain.value = v;
}

export const audioState = state;

/** Synthesize a short preview clip for the vibe checker quiz. */
export function playVibePreview(type: "lofi" | "rain" | "8bit" | "piano" | "cat_purr" | "fire_crackle") {
  const ac = ensure();
  if (!ac || state.muted) return;

  if (type === "lofi") {
    // A simple chill lo-fi kick-snare pattern
    // Kick 1
    tone(80, 0.15, { type: "sine", gain: 0.25 });
    // Hi-hat
    setTimeout(() => noiseBurst(0.02, 0.04, 3000), 200);
    // Snare (soft noise burst)
    setTimeout(() => {
      tone(150, 0.1, { type: "triangle", gain: 0.1 });
      noiseBurst(0.1, 0.06, 1000);
    }, 400);
    // Kick 2
    setTimeout(() => tone(80, 0.15, { type: "sine", gain: 0.25 }), 600);
    // Hi-hat
    setTimeout(() => noiseBurst(0.02, 0.04, 3000), 800);
    // Snare
    setTimeout(() => {
      tone(150, 0.1, { type: "triangle", gain: 0.1 });
      noiseBurst(0.1, 0.06, 1000);
    }, 1000);
  } else if (type === "rain") {
    // Forest rain sound (subtle noise burst with highpass filter)
    noiseBurst(1.8, 0.04, 900);
    // Add soft patter tones (very quiet and gentle)
    for (let i = 0; i < 6; i++) {
      setTimeout(() => {
        tone(300 + Math.random() * 400, 0.05, { type: "sine", gain: 0.01, attack: 0.01 });
      }, 150 + i * 250 + Math.random() * 100);
    }
  } else if (type === "8bit") {
    // Upbeat retro 8-bit melody
    const notes = [523.25, 587.33, 659.25, 783.99, 880.0, 1046.5];
    notes.forEach((f, i) => {
      setTimeout(() => {
        tone(f, 0.12, { type: "square", gain: 0.08, attack: 0.005 });
      }, i * 150);
    });
  } else if (type === "piano") {
    // Reflective slow piano chord
    playNote(261.63, 1.8); // C4
    setTimeout(() => playNote(329.63, 1.6), 150); // E4
    setTimeout(() => playNote(392.0, 1.4), 300); // G4
    setTimeout(() => playNote(523.25, 1.2), 450); // C5
  } else if (type === "cat_purr") {
    // Low frequency rumble (28-32 Hz triangle wave) repeated rapidly for a cozy purring texture
    for (let i = 0; i < 15; i++) {
      setTimeout(() => {
        tone(28 + Math.random() * 4, 0.08, { type: "triangle", gain: 0.28, attack: 0.02, release: 0.02 });
      }, i * 100);
    }
  } else if (type === "fire_crackle") {
    // Warm background hum + random high-frequency crackle snaps
    tone(60, 1.6, { type: "sine", gain: 0.08, attack: 0.2, release: 0.2 });
    for (let i = 0; i < 12; i++) {
      setTimeout(() => {
        tone(800 + Math.random() * 1200, 0.004, { type: "triangle", gain: 0.12, attack: 0.001, release: 0.003 });
        noiseBurst(0.01, 0.02, 2000);
      }, Math.random() * 1500);
    }
  }
}
