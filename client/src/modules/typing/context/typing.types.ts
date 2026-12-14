import type { Dispatch, SetStateAction } from "react";
import type { Config, CustomTextSettings, PartialConfig } from "@fizztype/shared";
import type {
  FilterGroup,
  TypingModes,
  TypingResultData,
} from "../types/typing.types";

export interface TypingContextType {
  config: Config;
  updateConfig: (patch: PartialConfig) => void;
  duration: number;
  setDuration: Dispatch<SetStateAction<number>>;
  typingMode: TypingModes;
  setTypingMode: Dispatch<SetStateAction<TypingModes>>;
  filterGroup: FilterGroup[];
  setFilterGroup: Dispatch<SetStateAction<FilterGroup[]>>;
  toggleFilterGroup: (value: FilterGroup) => void;
  customText: CustomTextSettings;
  setCustomText: Dispatch<SetStateAction<CustomTextSettings>>;
  specificQuoteId: number | null;
  setSpecificQuoteId: Dispatch<SetStateAction<number | null>>;
  practiceWords: string[] | null;
  startPracticeWords: (words: string[]) => void;
  isTypingStarted: boolean;
  setIsTypingStarted: Dispatch<SetStateAction<boolean>>;
  resetTypingStarted: () => void;
  isTestCompleted: boolean;
  setIsTestCompleted: Dispatch<SetStateAction<boolean>>;
  resultData: TypingResultData | null;
  setResultData: Dispatch<SetStateAction<TypingResultData | null>>;
  restartNonce: number;
  resetTest: () => void;
}
