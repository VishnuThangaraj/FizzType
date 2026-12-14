import { beforeEach, describe, expect, it, vi } from "vitest";
import {
  CLICK_SOUND_PACKS,
  ERROR_SOUND_PACKS,
  playClickSound,
  playErrorSound,
  playTimeWarningSound,
  resetAudioContextForTests,
} from "../audio-synth";

function createMockAudioContext() {
  const startFn = vi.fn();
  const stopFn = vi.fn();
  const setValueAtTimeFn = vi.fn();
  const rampFn = vi.fn();
  const connectFn = vi.fn();

  class MockAudioContext {
    currentTime = 0;
    sampleRate = 44100;
    state = "running";
    destination = {};
    resume = vi.fn().mockResolvedValue(undefined);
    createOscillator = vi.fn(() => ({
      type: "sine",
      frequency: { setValueAtTime: setValueAtTimeFn, exponentialRampToValueAtTime: rampFn },
      connect: connectFn,
      start: startFn,
      stop: stopFn,
    }));
    createGain = vi.fn(() => ({
      gain: { setValueAtTime: setValueAtTimeFn, exponentialRampToValueAtTime: rampFn },
      connect: connectFn,
    }));
    createBuffer = vi.fn((_ch: number, len: number) => ({
      getChannelData: () => new Float32Array(len),
    }));
    createBufferSource = vi.fn(() => ({
      buffer: null,
      connect: connectFn,
      start: startFn,
      stop: stopFn,
    }));
    createBiquadFilter = vi.fn(() => ({
      type: "bandpass",
      frequency: { setValueAtTime: setValueAtTimeFn },
      connect: connectFn,
    }));
  }

  return {
    MockAudioContext,
    startFn,
    stopFn,
    setValueAtTimeFn,
  };
}

describe("Web Audio API sound synthesizer (P6-T05)", () => {
  beforeEach(() => {
    resetAudioContextForTests();
  });

  it("exposes 26 click packs and 4 error packs cleanly", () => {
    expect(CLICK_SOUND_PACKS).toHaveLength(26);
    expect(ERROR_SOUND_PACKS).toHaveLength(4);
  });

  it("no-ops safely when pack is 'off' or AudioContext is absent", () => {
    const win = window as Window & { AudioContext?: unknown; webkitAudioContext?: unknown };
    const orig = win.AudioContext;
    const origWebkit = win.webkitAudioContext;
    win.AudioContext = undefined;
    win.webkitAudioContext = undefined;

    try {
      expect(playClickSound("1", 0.5)).toBe(false);
      expect(playClickSound("off", 0.5)).toBe(false);
      expect(playErrorSound("1", 0.5)).toBe(false);
      expect(playTimeWarningSound(0)).toBe(false);
    } finally {
      win.AudioContext = orig;
      win.webkitAudioContext = origWebkit;
    }
  });

  it("triggers oscillators and gain envelope when AudioContext is available", () => {
    const { MockAudioContext, startFn, stopFn, setValueAtTimeFn } =
      createMockAudioContext();
    const win = window as Window & { AudioContext?: unknown };
    const orig = win.AudioContext;
    win.AudioContext = MockAudioContext;

    try {
      expect(playClickSound("off", 0.5)).toBe(false);
      expect(playClickSound("1", 0.8)).toBe(true);
      expect(startFn).toHaveBeenCalled();
      expect(stopFn).toHaveBeenCalled();
      expect(setValueAtTimeFn).toHaveBeenCalled();

      expect(playErrorSound("2", 0.6)).toBe(true);
      expect(playTimeWarningSound(0.5)).toBe(true);
    } finally {
      win.AudioContext = orig;
    }
  });
});
