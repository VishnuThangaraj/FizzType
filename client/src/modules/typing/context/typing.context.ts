import { createContext, useContext } from "react";
import { DEFAULT_CONFIG } from "@fizztype/shared";
import type { TypingContextType } from "./typing.types";
import {
  initialFilterGroupState,
  initialModeState,
  initialTypingState,
} from "../state/initial-typing-state";

export const TypingContext = createContext<TypingContextType>({
  config: DEFAULT_CONFIG,
  updateConfig: () => {},
  duration: initialTypingState,
  setDuration: () => {},
  typingMode: initialModeState,
  setTypingMode: () => {},
  filterGroup: initialFilterGroupState,
  setFilterGroup: () => {},
  toggleFilterGroup: () => {},
  customText: {
    text: ["The", "quick", "brown", "fox", "jumps", "over", "the", "lazy", "dog"],
    mode: "repeat",
    limit: { mode: "none", value: 0 },
    pipeDelimiter: false,
  },
  setCustomText: () => {},
  specificQuoteId: null,
  setSpecificQuoteId: () => {},
  practiceWords: null,
  startPracticeWords: () => {},
  isTypingStarted: false,
  setIsTypingStarted: () => {},
  resetTypingStarted: () => {},
  isTestCompleted: false,
  setIsTestCompleted: () => {},
  resultData: null,
  setResultData: () => {},
  restartNonce: 0,
  resetTest: () => {},
});

export const useTypingContext = (): TypingContextType => {
  return useContext(TypingContext);
};
