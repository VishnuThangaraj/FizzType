import React, { useState, useCallback, useMemo, type ReactNode } from "react";
import {
  DEFAULT_CONFIG,
  type Config,
  type CustomTextSettings,
  type PartialConfig,
} from "@fizztype/shared";
import type {
  FilterGroup,
  TypingModes,
  TypingResultData,
} from "../types/typing.types";
import { TypingContext } from "./typing.context";
import type { TypingContextType } from "./typing.types";

export interface TypingProviderProps {
  children: ReactNode;
}

const DEFAULT_CUSTOM_TEXT: CustomTextSettings = {
  text: ["The", "quick", "brown", "fox", "jumps", "over", "the", "lazy", "dog"],
  mode: "repeat",
  limit: { mode: "none", value: 0 },
  pipeDelimiter: false,
};

export const TypingProvider: React.FC<TypingProviderProps> = ({ children }) => {
  const [config, setConfig] = useState<Config>(DEFAULT_CONFIG);
  const [customText, setCustomText] = useState<CustomTextSettings>(DEFAULT_CUSTOM_TEXT);
  const [specificQuoteId, setSpecificQuoteId] = useState<number | null>(null);
  const [practiceWords, setPracticeWords] = useState<string[] | null>(null);
  const [isTypingStarted, setIsTypingStarted] = useState<boolean>(false);
  const [isTestCompleted, setIsTestCompleted] = useState<boolean>(false);
  const [resultData, setResultData] = useState<TypingResultData | null>(null);
  const [restartNonce, setRestartNonce] = useState<number>(0);

  const updateConfig = useCallback((patch: PartialConfig) => {
    setIsTypingStarted(false);
    setIsTestCompleted(false);
    setResultData(null);
    if (patch.mode && patch.mode !== "custom") {
      setPracticeWords(null);
    }
    if (patch.mode && patch.mode !== "quote") {
      setSpecificQuoteId(null);
    }
    setConfig((prev) => ({ ...prev, ...patch }));
  }, []);

  const setDuration = useCallback<TypingContextType["setDuration"]>((value) => {
    setIsTypingStarted(false);
    setIsTestCompleted(false);
    setResultData(null);
    setConfig((prev) => {
      const next = typeof value === "function" ? value(prev.time) : value;
      return { ...prev, time: next };
    });
  }, []);

  const setTypingMode = useCallback<TypingContextType["setTypingMode"]>((value) => {
    setPracticeWords(null);
    setIsTypingStarted(false);
    setIsTestCompleted(false);
    setResultData(null);
    setSpecificQuoteId(null);
    setConfig((prev) => {
      const next: TypingModes = typeof value === "function" ? value(prev.mode) : value;
      return { ...prev, mode: next };
    });
  }, []);

  const filterGroup = useMemo<FilterGroup[]>(() => {
    const active: FilterGroup[] = [];
    if (config.punctuation) active.push("punctuation");
    if (config.numbers) active.push("numbers");
    return active;
  }, [config.punctuation, config.numbers]);

  const setFilterGroup = useCallback<TypingContextType["setFilterGroup"]>((value) => {
    setIsTypingStarted(false);
    setIsTestCompleted(false);
    setResultData(null);
    setConfig((prev) => {
      const current: FilterGroup[] = [];
      if (prev.punctuation) current.push("punctuation");
      if (prev.numbers) current.push("numbers");
      const next = typeof value === "function" ? value(current) : value;
      return {
        ...prev,
        punctuation: next.includes("punctuation"),
        numbers: next.includes("numbers"),
      };
    });
  }, []);

  const toggleFilterGroup = useCallback((value: FilterGroup) => {
    setIsTypingStarted(false);
    setIsTestCompleted(false);
    setResultData(null);
    setConfig((prev) => {
      if (value === "punctuation") return { ...prev, punctuation: !prev.punctuation };
      if (value === "numbers") return { ...prev, numbers: !prev.numbers };
      return prev;
    });
  }, []);

  const resetTypingStarted = useCallback(() => {
    setIsTypingStarted(false);
  }, []);

  const resetTest = useCallback(() => {
    setPracticeWords(null);
    setIsTypingStarted(false);
    setIsTestCompleted(false);
    setResultData(null);
    setRestartNonce((n) => n + 1);
  }, []);

  const startPracticeWords = useCallback((words: string[]) => {
    const clean = words.filter(Boolean);
    if (clean.length === 0) return;
    setPracticeWords(clean);
    setCustomText({
      text: clean,
      mode: "simple",
      limit: { mode: "none", value: 0 },
      pipeDelimiter: false,
    });
    setConfig((prev) => ({ ...prev, mode: "custom" }));
    setIsTypingStarted(false);
    setIsTestCompleted(false);
    setResultData(null);
    setRestartNonce((n) => n + 1);
  }, []);

  const value: TypingContextType = useMemo(
    () => ({
      config,
      updateConfig,
      duration: config.time,
      setDuration,
      typingMode: config.mode,
      setTypingMode,
      filterGroup,
      setFilterGroup,
      toggleFilterGroup,
      customText,
      setCustomText,
      specificQuoteId,
      setSpecificQuoteId,
      practiceWords,
      startPracticeWords,
      isTypingStarted,
      setIsTypingStarted,
      resetTypingStarted,
      isTestCompleted,
      setIsTestCompleted,
      resultData,
      setResultData,
      restartNonce,
      resetTest,
    }),
    [
      config,
      updateConfig,
      setDuration,
      setTypingMode,
      filterGroup,
      setFilterGroup,
      toggleFilterGroup,
      customText,
      specificQuoteId,
      practiceWords,
      startPracticeWords,
      isTypingStarted,
      resetTypingStarted,
      isTestCompleted,
      resultData,
      restartNonce,
      resetTest,
    ],
  );

  return (
    <TypingContext.Provider value={value}>{children}</TypingContext.Provider>
  );
};
