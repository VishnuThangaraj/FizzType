export interface AudioPackMeta {
  id: string;
  label: string;
  freqHz: number;
  decayMs: number;
  waveform: OscillatorType;
  noiseLevel: number;
}

export const CLICK_SOUND_PACKS: AudioPackMeta[] = [
  { id: "1", label: "Clicky Blue", freqHz: 520, decayMs: 28, waveform: "triangle", noiseLevel: 0.45 },
  { id: "2", label: "Tactile Brown", freqHz: 340, decayMs: 24, waveform: "sine", noiseLevel: 0.3 },
  { id: "3", label: "Linear Red", freqHz: 260, decayMs: 20, waveform: "sine", noiseLevel: 0.2 },
  { id: "4", label: "Silent Black", freqHz: 190, decayMs: 18, waveform: "sine", noiseLevel: 0.12 },
  { id: "5", label: "Topre Thock", freqHz: 165, decayMs: 36, waveform: "triangle", noiseLevel: 0.28 },
  { id: "6", label: "Typewriter", freqHz: 780, decayMs: 34, waveform: "square", noiseLevel: 0.55 },
  { id: "7", label: "Soft Pop", freqHz: 420, decayMs: 22, waveform: "sine", noiseLevel: 0.08 },
  { id: "8", label: "High Beep", freqHz: 960, decayMs: 25, waveform: "sine", noiseLevel: 0.05 },
  { id: "9", label: "Cream Linear", freqHz: 290, decayMs: 26, waveform: "triangle", noiseLevel: 0.25 },
  { id: "10", label: "Rhythm Click", freqHz: 680, decayMs: 16, waveform: "triangle", noiseLevel: 0.4 },
  { id: "11", label: "Box Jade", freqHz: 610, decayMs: 30, waveform: "square", noiseLevel: 0.5 },
  { id: "12", label: "Holy Tactile", freqHz: 370, decayMs: 28, waveform: "triangle", noiseLevel: 0.32 },
  { id: "13", label: "Silky Linear", freqHz: 310, decayMs: 20, waveform: "sine", noiseLevel: 0.18 },
  { id: "14", label: "Gateron Yellow", freqHz: 245, decayMs: 22, waveform: "sine", noiseLevel: 0.22 },
  { id: "15", label: "Rubber Dome", freqHz: 150, decayMs: 30, waveform: "sine", noiseLevel: 0.14 },
  { id: "16", label: "Chalky PBT", freqHz: 410, decayMs: 25, waveform: "triangle", noiseLevel: 0.35 },
  { id: "17", label: "Hollow ABS", freqHz: 490, decayMs: 27, waveform: "triangle", noiseLevel: 0.38 },
  { id: "18", label: "Sharp Snap", freqHz: 840, decayMs: 14, waveform: "sawtooth", noiseLevel: 0.48 },
  { id: "19", label: "Crisp Latch", freqHz: 710, decayMs: 19, waveform: "square", noiseLevel: 0.42 },
  { id: "20", label: "Subtle Tap", freqHz: 220, decayMs: 15, waveform: "sine", noiseLevel: 0.1 },
  { id: "21", label: "Low Thump", freqHz: 135, decayMs: 42, waveform: "sine", noiseLevel: 0.2 },
  { id: "22", label: "Glass Tap", freqHz: 1100, decayMs: 18, waveform: "sine", noiseLevel: 0.15 },
  { id: "23", label: "Wood Block", freqHz: 460, decayMs: 24, waveform: "triangle", noiseLevel: 0.16 },
  { id: "24", label: "Spring Ping", freqHz: 880, decayMs: 48, waveform: "sine", noiseLevel: 0.12 },
  { id: "25", label: "Switch Clack", freqHz: 560, decayMs: 26, waveform: "sawtooth", noiseLevel: 0.4 },
  { id: "26", label: "Synth Pulse", freqHz: 640, decayMs: 22, waveform: "square", noiseLevel: 0.1 },
];

export const ERROR_SOUND_PACKS: AudioPackMeta[] = [
  { id: "1", label: "Damage", freqHz: 155, decayMs: 95, waveform: "sawtooth", noiseLevel: 0.25 },
  { id: "2", label: "Square Buzz", freqHz: 180, decayMs: 80, waveform: "square", noiseLevel: 0.15 },
  { id: "3", label: "Sharp Error", freqHz: 240, decayMs: 65, waveform: "sawtooth", noiseLevel: 0.1 },
  { id: "4", label: "Deep Thud", freqHz: 115, decayMs: 110, waveform: "triangle", noiseLevel: 0.2 },
];

let sharedAudioCtx: AudioContext | null = null;
let cachedNoiseBuffer: AudioBuffer | null = null;

function getAudioContext(): AudioContext | null {
  if (typeof window === "undefined") return null;
  if (sharedAudioCtx) {
    if (sharedAudioCtx.state === "suspended" && typeof sharedAudioCtx.resume === "function") {
      sharedAudioCtx.resume().catch(() => {});
    }
    return sharedAudioCtx;
  }

  const Ctor =
    window.AudioContext ??
    (window as Window & { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!Ctor) return null;

  try {
    sharedAudioCtx = new Ctor();
    return sharedAudioCtx;
  } catch {
    return null;
  }
}

export function resetAudioContextForTests(): void {
  sharedAudioCtx = null;
  cachedNoiseBuffer = null;
}

function getNoiseBuffer(ctx: AudioContext): AudioBuffer | null {
  if (cachedNoiseBuffer) return cachedNoiseBuffer;
  if (typeof ctx.createBuffer !== "function") return null;
  const sampleRate = ctx.sampleRate || 44100;
  const length = Math.floor(sampleRate * 0.08);
  const buffer = ctx.createBuffer(1, length, sampleRate);
  const channel = buffer.getChannelData(0);
  for (let i = 0; i < length; i++) {
    channel[i] = Math.random() * 2 - 1;
  }
  cachedNoiseBuffer = buffer;
  return buffer;
}

function triggerProfile(meta: AudioPackMeta, volume: number, endFreqMultiplier = 0.55): boolean {
  const safeVol = Math.max(0, Math.min(1, volume));
  if (safeVol <= 0) return false;

  const ctx = getAudioContext();
  if (!ctx) return false;

  const now = ctx.currentTime ?? 0;
  const durationSec = meta.decayMs / 1000;
  const jitter = 0.96 + Math.random() * 0.08;

  const osc = ctx.createOscillator();
  const gain = ctx.createGain();

  osc.type = meta.waveform;
  const startFreq = meta.freqHz * jitter;
  osc.frequency.setValueAtTime(startFreq, now);
  osc.frequency.exponentialRampToValueAtTime(
    Math.max(40, startFreq * endFreqMultiplier),
    now + durationSec,
  );

  gain.gain.setValueAtTime(safeVol * 0.28, now);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + durationSec);

  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start(now);
  osc.stop(now + durationSec);

  if (
    meta.noiseLevel > 0 &&
    typeof ctx.createBufferSource === "function" &&
    typeof ctx.createBiquadFilter === "function"
  ) {
    const noiseBuf = getNoiseBuffer(ctx);
    if (noiseBuf) {
      const noiseSrc = ctx.createBufferSource();
      noiseSrc.buffer = noiseBuf;
      const filter = ctx.createBiquadFilter();
      filter.type = "bandpass";
      filter.frequency.setValueAtTime(Math.min(4000, startFreq * 2.2), now);

      const noiseGain = ctx.createGain();
      noiseGain.gain.setValueAtTime(safeVol * meta.noiseLevel * 0.25, now);
      noiseGain.gain.exponentialRampToValueAtTime(0.0001, now + durationSec * 0.8);

      noiseSrc.connect(filter);
      filter.connect(noiseGain);
      noiseGain.connect(ctx.destination);
      noiseSrc.start(now);
      noiseSrc.stop(now + durationSec * 0.8);
    }
  }

  return true;
}

export function playClickSound(packId: string, volume: number): boolean {
  if (!packId || packId === "off") return false;
  const idx = Number.parseInt(packId, 10);
  const profile =
    CLICK_SOUND_PACKS.find((p) => p.id === packId) ??
    (Number.isFinite(idx) && idx > 0
      ? CLICK_SOUND_PACKS[(idx - 1) % CLICK_SOUND_PACKS.length]
      : CLICK_SOUND_PACKS[0]);
  if (!profile) return false;
  return triggerProfile(profile, volume, 0.55);
}

export function playErrorSound(packId: string, volume: number): boolean {
  if (!packId || packId === "off") return false;
  const profile =
    ERROR_SOUND_PACKS.find((p) => p.id === packId) ?? ERROR_SOUND_PACKS[0]!;
  return triggerProfile(profile, volume, 0.72);
}

export function playTimeWarningSound(volume: number): boolean {
  return triggerProfile(
    {
      id: "warning",
      label: "Warning Chime",
      freqHz: 880,
      decayMs: 120,
      waveform: "sine",
      noiseLevel: 0,
    },
    volume,
    0.75,
  );
}

export const previewClick = playClickSound;
export const previewError = playErrorSound;
