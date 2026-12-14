import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type Dispatch,
  type SetStateAction,
} from "react";
import type { TypingCount } from "../types/typing.types";
import { initialTypingCountState } from "../state/initial-typing-state";
import { sampleWords } from "../../../shared/data/sample-words.data";
import { useTheme } from "../../../shared/context";

export interface KeyPressStats {
  correct: number;
  incorrect: number;
  extra: number;
  missed: number;
}

export interface UseTypingKeyPressOptions {
  isFocused?: boolean;
  onKeyLog?: (type: "correct" | "incorrect" | "extra") => void;
}

export const useTypingKeyPress = (
  options: boolean | UseTypingKeyPressOptions = true,
) => {
  const isFocused = typeof options === "boolean" ? options : (options.isFocused ?? true);
  const onKeyLog = typeof options === "object" ? options.onKeyLog : undefined;

  const { tertiary, invalid } = useTheme();
  const valid = tertiary;

  const letterRefs = useRef(new Map<string, HTMLSpanElement>());

  const [wordCount, setWordCount]: [
    TypingCount,
    Dispatch<SetStateAction<TypingCount>>,
  ] = useState(initialTypingCountState);

  const [letterCount, setLetterCount]: [
    TypingCount,
    Dispatch<SetStateAction<TypingCount>>,
  ] = useState(initialTypingCountState);

  const [currentKey, setCurrentKey] = useState("");
  const [currentIndex, setCurrentIndex] = useState(0);
  const [typedWords, setTypedWords] = useState<Record<number, string>>({});

  const [charStats, setCharStats] = useState<KeyPressStats>({
    correct: 0,
    incorrect: 0,
    extra: 0,
    missed: 0,
  });

  const onKeyLogRef = useRef(onKeyLog);
  useEffect(() => {
    onKeyLogRef.current = onKeyLog;
  }, [onKeyLog]);

  const handleUpdateKeyPress = useCallback(
    (letter: string) => {
      const currentWordIndex = wordCount.total % sampleWords.length;
      const currentWord = sampleWords[currentWordIndex] || "";

      // Allow up to 10 extra characters
      if (currentIndex >= currentWord.length + 10) return;

      const isExtra = currentIndex >= currentWord.length;
      const isCorrect = !isExtra && currentWord[currentIndex] === letter;

      if (isExtra) {
        setCharStats((prev) => ({ ...prev, extra: prev.extra + 1 }));
        onKeyLogRef.current?.("extra");
      } else if (isCorrect) {
        setCharStats((prev) => ({ ...prev, correct: prev.correct + 1 }));
        onKeyLogRef.current?.("correct");
      } else {
        setCharStats((prev) => ({ ...prev, incorrect: prev.incorrect + 1 }));
        onKeyLogRef.current?.("incorrect");
      }

      setLetterCount((prev) => ({
        total: prev.total + 1,
        correct: isCorrect ? prev.correct + 1 : prev.correct,
      }));

      setTypedWords((prev) => ({
        ...prev,
        [wordCount.total]: (prev[wordCount.total] || "") + letter,
      }));

      setCurrentIndex((prev) => prev + 1);
    },
    [wordCount.total, currentIndex],
  );

  const handleBackspacePress = useCallback(() => {
    if (currentIndex > 0) {
      setTypedWords((prev) => {
        const currentTyped = prev[wordCount.total] || "";
        return {
          ...prev,
          [wordCount.total]: currentTyped.slice(0, -1),
        };
      });
      setCurrentIndex((prev) => prev - 1);
    }
  }, [wordCount.total, currentIndex]);

  const handleSpacePress = useCallback(() => {
    if (currentIndex > 0) {
      const currentWordIndex = wordCount.total % sampleWords.length;
      const currentWord = sampleWords[currentWordIndex] || "";
      const typed = typedWords[wordCount.total] || "";

      let missedInWord = 0;
      if (currentIndex < currentWord.length) {
        missedInWord = currentWord.length - currentIndex;
      }

      const isWordCorrect = typed === currentWord;

      setCharStats((prev) => ({
        ...prev,
        missed: prev.missed + missedInWord,
        correct: isWordCorrect ? prev.correct + 1 : prev.correct,
      }));

      if (isWordCorrect) {
        onKeyLogRef.current?.("correct");
      }

      setWordCount((prev) => ({
        total: prev.total + 1,
        correct: isWordCorrect ? prev.correct + 1 : prev.correct,
      }));
      setCurrentIndex(0);
    }
  }, [currentIndex, wordCount.total, typedWords]);

  // Detect keypress
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === "INPUT" ||
          target.tagName === "TEXTAREA" ||
          target.isContentEditable)
      ) {
        return;
      }

      if (!isFocused) return;

      if (/^[a-zA-Z0-9.,'!?:;\-_/]$/.test(e.key)) {
        setCurrentKey(e.key);
        handleUpdateKeyPress(e.key.toLowerCase());
      } else if (e.key === "Backspace") {
        e.preventDefault();
        handleBackspacePress();
      } else if (e.key === " ") {
        e.preventDefault();
        handleSpacePress();
      }
    };

    window.addEventListener("keydown", handleKeyDown);

    return () => {
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [isFocused, handleUpdateKeyPress, handleBackspacePress, handleSpacePress]);

  // reset the current test
  const handleTestReset = useCallback(() => {
    setWordCount(initialTypingCountState);
    setLetterCount(initialTypingCountState);
    setCurrentIndex(0);
    setCurrentKey("");
    setTypedWords({});
    setCharStats({
      correct: 0,
      incorrect: 0,
      extra: 0,
      missed: 0,
    });
  }, []);

  return {
    // refs
    letterRefs,

    //state
    wordCount,
    currentKey,
    letterCount,
    currentIndex,
    typedWords,
    charStats,

    // data
    sampleWords,

    // styling classes
    valid,
    invalid,

    handleTestReset,
  };
};
