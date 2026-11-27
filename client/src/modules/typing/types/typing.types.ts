export type TypingModes = "time" | "words" | "quote" | "zen" | "custom";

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
  time: number;
  testType: {
    mode: TypingModes;
    amount: number;
    language: string;
  };
  history: SecondHistoryItem[];
}
