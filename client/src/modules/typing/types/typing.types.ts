import type {
  Config,
  Difficulty,
  EventLog,
  PartialConfig,
  Mode as SharedTypingModes,
} from "@fizztype/shared";
import type { QuoteAsset } from "../engine/words-generator";
import type { FailReason } from "../engine/typing-engine";

export type TypingModes = SharedTypingModes;
export type FilterGroup = "punctuation" | "numbers" | "none";

export interface TypingCount {
  total: number;
  correct: number;
}

export interface SecondHistoryItem {
  second: number;
  wpm: number;
  raw: number;
  errors: number;
}

export interface TypingResultData {
  wpm: number;
  raw: number;
  accuracy: number;
  characters: {
    correct: number;
    incorrect: number;
    extra: number;
    missed: number;
  };
  consistency: number;
  keyConsistency?: number;
  time: number;
  testType: {
    mode: TypingModes;
    amount: number | string;
    language: string;
    punctuation?: boolean;
    numbers?: boolean;
    difficulty?: Difficulty;
    funbox?: string[];
    blindMode?: boolean;
    bailedOut?: boolean;
  };
  history: SecondHistoryItem[];
  eventLog?: EventLog;
  missedWords?: string[];
  checkStatus?: "ok" | "tooShort" | "failed";
  failReason?: FailReason;
  quoteMeta?: QuoteAsset;
  isPb?: boolean;
}

export type UpdateTestConfigFn = (patch: PartialConfig) => void;
export type { Config };
