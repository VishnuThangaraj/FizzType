import { useCallback, useEffect, useRef } from "react";
import {
  playClickSound,
  playErrorSound,
  playTimeWarningSound,
} from "../../../services/audio-synth";

export interface UseTypingAudioOptions {
  soundVolume: number;
  playSoundOnClick: string;
  playSoundOnError: string;
  playTimeWarning: "off" | "1" | "3" | "5" | "10";
  isRunning: boolean;
  remainingSeconds: number | null;
}

export function useTypingAudio({
  soundVolume,
  playSoundOnClick,
  playSoundOnError,
  playTimeWarning,
  isRunning,
  remainingSeconds,
}: UseTypingAudioOptions) {
  const warnedSecondRef = useRef<number | null>(null);

  useEffect(() => {
    if (!isRunning) {
      warnedSecondRef.current = null;
      return;
    }
    if (playTimeWarning === "off" || remainingSeconds === null) return;
    const targetSec = Number.parseInt(playTimeWarning, 10);
    if (remainingSeconds === targetSec && warnedSecondRef.current !== targetSec) {
      warnedSecondRef.current = targetSec;
      playTimeWarningSound(soundVolume);
    }
  }, [isRunning, remainingSeconds, playTimeWarning, soundVolume]);

  const handleKeyAudio = useCallback(
    (hasError = false) => {
      if (hasError && playSoundOnError !== "off") {
        playErrorSound(playSoundOnError, soundVolume);
        return;
      }
      if (playSoundOnClick !== "off") {
        playClickSound(playSoundOnClick, soundVolume);
      }
    },
    [playSoundOnClick, playSoundOnError, soundVolume],
  );

  return { handleKeyAudio };
}
