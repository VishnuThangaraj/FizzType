import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { applyFunboxWordTransforms } from "@fizztype/shared";
import {
  TypingEngine,
  type EngineCompletionOutput,
  type TypingEngineSnapshot,
} from "../engine/typing-engine";
import {
  appendMoreWords,
  generateWords,
  getCachedLanguageWordlist,
  getCachedQuotesForLanguage,
  loadLanguageWordlist,
  loadQuotesForLanguage,
  type QuoteAsset,
} from "../engine/words-generator";
import {
  getFunboxContainerClasses,
  isNoQuitActive,
  isWordHiddenByFunbox,
} from "../engine/funbox-effects";
import useTyping from "../hooks/use-typing";
import { usePaceCaret, resolvePaceWpm } from "../hooks/use-pace-caret";
import { useTypingAudio } from "../hooks/use-typing-audio";
import { Caret } from "./Caret";
import { PaceCaret } from "./PaceCaret";
import { CompositionDisplay } from "./CompositionDisplay";
import { LiveStats } from "./LiveStats";
import { TestKeymap } from "./TestKeymap";
import { TestModesNotice } from "./TestModesNotice";
import { Word } from "./Word";
import { WordsInput } from "./WordsInput";
import FocusOverlay from "./FocusOverlay";
import TestReset from "./TestReset";
import type { TypingResultData } from "../types/typing.types";

const INACTIVITY_TIMEOUT_MS = 15000;

function mapCompletionToResultData(
  output: EngineCompletionOutput,
  quoteMeta?: QuoteAsset,
): TypingResultData {
  const { completedResult, stats, eventLog, checkStatus, failReason } = output;
  const history = stats.chartData.wpm.map((wpm, idx) => ({
    second: idx + 1,
    wpm,
    raw: stats.chartData.burst[idx] ?? 0,
    errors: stats.chartData.err[idx] ?? 0,
  }));

  return {
    wpm: stats.wpm,
    raw: stats.rawWpm,
    accuracy: stats.acc,
    characters: {
      correct: stats.charStats[0],
      incorrect: stats.charStats[1],
      extra: stats.charStats[2],
      missed: stats.charStats[3],
    },
    consistency: stats.consistency,
    keyConsistency: stats.keyConsistency,
    time: stats.testDuration,
    testType: {
      mode: completedResult.mode,
      amount: completedResult.mode2,
      language: completedResult.language,
      punctuation: completedResult.punctuation,
      numbers: completedResult.numbers,
      difficulty: completedResult.difficulty,
      funbox: completedResult.funbox,
      blindMode: completedResult.blindMode,
      bailedOut: completedResult.bailedOut,
    },
    history,
    eventLog,
    missedWords: stats.missedWords,
    checkStatus,
    failReason,
    quoteMeta,
  };
}

const TypingScreen = () => {
  const {
    restartNonce,
    config,
    customText,
    specificQuoteId,
    practiceWords,
  } = useTyping();

  const screenKey = [
    restartNonce,
    config.mode,
    config.time,
    config.words,
    config.quoteLength.join(","),
    config.language,
    config.punctuation ? "1" : "0",
    config.numbers ? "1" : "0",
    config.britishEnglish ? "1" : "0",
    config.difficulty,
    config.funbox.join(","),
    specificQuoteId ?? "",
    practiceWords ? practiceWords.join(" ") : "",
    customText.mode,
    customText.pipeDelimiter ? "1" : "0",
    customText.limit.mode,
    customText.limit.value,
    customText.text.join(" "),
  ].join("|");

  return <TypingScreenInner key={screenKey} />;
};

const TypingScreenInner = () => {
  const {
    config,
    customText,
    specificQuoteId,
    practiceWords,
    isTypingStarted,
    setIsTypingStarted,
    setIsTestCompleted,
    setResultData,
    resetTest,
  } = useTyping();

  const [languagePool, setLanguagePool] = useState<string[]>(() =>
    getCachedLanguageWordlist(config.language),
  );
  const [quotesPool, setQuotesPool] = useState<QuoteAsset[]>(() =>
    config.mode === "quote" ? getCachedQuotesForLanguage(config.language) : [],
  );
  const [isFocused, setIsFocused] = useState(true);
  const [isTypingActive, setIsTypingActive] = useState(false);
  const [tabArmed, setTabArmed] = useState(false);
  const [activeKeyPress, setActiveKeyPress] = useState<{
    code: string;
    hasError: boolean;
  } | null>(null);

  const inputRef = useRef<HTMLTextAreaElement>(null);
  const viewportRef = useRef<HTMLDivElement>(null);
  const wordsContainerRef = useRef<HTMLDivElement>(null);
  const caretRef = useRef<HTMLDivElement>(null);
  const paceCaretRef = useRef<HTMLDivElement>(null);
  const wordRefs = useRef<Map<number, HTMLDivElement>>(new Map());
  const letterRefs = useRef<Map<string, HTMLSpanElement>>(new Map());
  const inactivityTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const typingPulseTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const tabArmTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const keyFlashTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const engineRef = useRef<TypingEngine | null>(null);
  const quoteMetaRef = useRef<QuoteAsset | undefined>(undefined);

  useEffect(() => {
    let active = true;
    loadLanguageWordlist(config.language).then((words) => {
      if (active) setLanguagePool(words);
    });
    if (config.mode === "quote") {
      loadQuotesForLanguage(config.language).then((quotes) => {
        if (active) setQuotesPool(quotes);
      });
    }
    return () => {
      active = false;
    };
  }, [config.language, config.mode]);

  const initialGeneration = useMemo(() => {
    if (practiceWords && practiceWords.length > 0 && config.mode === "custom") {
      return { words: [...practiceWords], quote: undefined };
    }
    const generated = generateWords(
      {
        mode: config.mode,
        time: config.time,
        words: config.words,
        quoteLength: config.quoteLength,
        language: config.language,
        punctuation: config.punctuation,
        numbers: config.numbers,
        britishEnglish: config.britishEnglish,
        customText,
        specificQuoteId: specificQuoteId ?? undefined,
      },
      languagePool,
      quotesPool,
    );
    const transformedWords =
      config.mode === "zen"
        ? []
        : applyFunboxWordTransforms(generated.words, config.funbox);
    return { words: transformedWords, quote: generated.quote };
  }, [
    practiceWords,
    config.mode,
    config.time,
    config.words,
    config.quoteLength,
    config.language,
    config.punctuation,
    config.numbers,
    config.britishEnglish,
    config.funbox,
    customText,
    specificQuoteId,
    languagePool,
    quotesPool,
  ]);

  const [snapshot, setSnapshot] = useState<TypingEngineSnapshot>(() => ({
    words: initialGeneration.words,
    typedWords: [""],
    activeWordIndex: 0,
    composingText: "",
    status: "idle",
    failReason: null,
    elapsedMs: 0,
    elapsedSeconds: 0,
    remainingSeconds: config.mode === "time" ? config.time : null,
    liveWpm: 0,
    liveRaw: 0,
    liveAcc: 100,
    correctInputs: 0,
    incorrectInputs: 0,
  }));

  const scheduleInactivityBlur = useCallback(() => {
    if (inactivityTimerRef.current) clearTimeout(inactivityTimerRef.current);
    inactivityTimerRef.current = setTimeout(() => {
      setIsFocused(false);
    }, INACTIVITY_TIMEOUT_MS);
  }, []);

  const markTypingPulse = useCallback(() => {
    setIsTypingActive(true);
    if (typingPulseTimerRef.current) clearTimeout(typingPulseTimerRef.current);
    typingPulseTimerRef.current = setTimeout(() => {
      setIsTypingActive(false);
    }, 500);
    scheduleInactivityBlur();
  }, [scheduleInactivityBlur]);

  const focusTypingInput = useCallback(() => {
    setIsFocused(true);
    scheduleInactivityBlur();
    inputRef.current?.focus({ preventScroll: true });
  }, [scheduleInactivityBlur]);

  useEffect(() => {
    engineRef.current?.destroy();
    quoteMetaRef.current = initialGeneration.quote;

    const timeLimit =
      config.mode === "time"
        ? config.time
        : config.mode === "custom" && customText.limit.mode === "time"
          ? customText.limit.value
          : 0;

    const mode2 =
      config.mode === "time"
        ? String(config.time)
        : config.mode === "words"
          ? String(config.words)
          : config.mode === "quote"
            ? String(initialGeneration.quote?.id ?? 0)
            : config.mode;

    const engine = new TypingEngine({
      mode: config.mode,
      mode2,
      language: config.language,
      targetWords: initialGeneration.words,
      timeLimitSeconds: timeLimit,
      punctuation: config.punctuation,
      numbers: config.numbers,
      difficulty: config.difficulty,
      funbox: config.funbox,
      freedomMode: config.freedomMode,
      strictSpace: config.strictSpace,
      stopOnError: config.stopOnError,
      deleteOnError: config.deleteOnError,
      confidenceMode: config.confidenceMode,
      quickEnd: config.quickEnd,
      blindMode: config.blindMode,
      lazyMode: config.lazyMode,
      minWpm: config.minWpm,
      minWpmCustomSpeed: config.minWpmCustomSpeed,
      minAcc: config.minAcc,
      minAccCustom: config.minAccCustom,
      minBurst: config.minBurst,
      minBurstCustomSpeed: config.minBurstCustomSpeed,
      quoteLength: initialGeneration.quote
        ? initialGeneration.quote.length <= 100
          ? 0
          : initialGeneration.quote.length <= 300
            ? 1
            : initialGeneration.quote.length <= 600
              ? 2
              : 3
        : -1,
      onNeedMoreWords:
        config.mode === "time" ||
        (config.mode === "words" && config.words === 0) ||
        (config.mode === "custom" && customText.limit.mode === "time")
          ? () => {
              const currentWords = engineRef.current?.getSnapshot().words ?? [];
              const batch = appendMoreWords(
                currentWords,
                50,
                {
                  punctuation: config.punctuation,
                  numbers: config.numbers,
                  britishEnglish: config.britishEnglish,
                },
                languagePool,
              );
              return applyFunboxWordTransforms(batch, config.funbox);
            }
          : undefined,
      onStateChange: (nextSnap) => {
        setSnapshot(nextSnap);
        setIsTypingStarted(nextSnap.status === "running");
      },
      onFinish: (output) => {
        setIsTypingStarted(false);
        setResultData(mapCompletionToResultData(output, quoteMetaRef.current));
        setIsTestCompleted(true);
      },
    });

    let destroyed = false;
    engineRef.current = engine;
    queueMicrotask(() => {
      if (!destroyed) {
        setIsTypingStarted(false);
        setSnapshot(engine.getSnapshot());
      }
    });

    return () => {
      destroyed = true;
      engine.destroy();
      engineRef.current = null;
    };
  }, [
    initialGeneration,
    config.mode,
    config.time,
    config.words,
    config.language,
    config.punctuation,
    config.numbers,
    config.britishEnglish,
    config.difficulty,
    config.funbox,
    config.freedomMode,
    config.strictSpace,
    config.stopOnError,
    config.deleteOnError,
    config.confidenceMode,
    config.quickEnd,
    config.blindMode,
    config.lazyMode,
    config.minWpm,
    config.minWpmCustomSpeed,
    config.minAcc,
    config.minAccCustom,
    config.minBurst,
    config.minBurstCustomSpeed,
    customText.limit.mode,
    customText.limit.value,
    languagePool,
    setIsTypingStarted,
    setResultData,
    setIsTestCompleted,
  ]);

  useEffect(() => {
    return () => {
      if (inactivityTimerRef.current) clearTimeout(inactivityTimerRef.current);
      if (typingPulseTimerRef.current) clearTimeout(typingPulseTimerRef.current);
      if (tabArmTimerRef.current) clearTimeout(tabArmTimerRef.current);
      if (keyFlashTimerRef.current) clearTimeout(keyFlashTimerRef.current);
    };
  }, []);

  useEffect(() => {
    if (!document.querySelector('[data-modal-open="true"]')) {
      inputRef.current?.focus({ preventScroll: true });
      scheduleInactivityBlur();
    }
  }, [scheduleInactivityBlur]);

  useEffect(() => {
    const onGlobalKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === "INPUT" ||
          target.tagName === "TEXTAREA" ||
          target.tagName === "SELECT" ||
          target.isContentEditable)
      ) {
        return;
      }
      if (document.querySelector('[role="dialog"]')) return;
      if (e.ctrlKey || e.metaKey || e.altKey) return;

      if (e.key.length === 1 || e.key === "Backspace") {
        focusTypingInput();
      }
    };
    window.addEventListener("keydown", onGlobalKeyDown);
    return () => window.removeEventListener("keydown", onGlobalKeyDown);
  }, [focusTypingInput]);

  const registerWordRef = useCallback((idx: number, el: HTMLDivElement | null) => {
    if (el) wordRefs.current.set(idx, el);
    else wordRefs.current.delete(idx);
  }, []);

  const registerLetterRef = useCallback((key: string, el: HTMLSpanElement | null) => {
    if (el) letterRefs.current.set(key, el);
    else letterRefs.current.delete(key);
  }, []);

  const positionCaretElement = useCallback(
    (
      caretEl: HTMLDivElement | null,
      wordIndex: number,
      typedLen: number,
      wordStr: string,
    ): number | null => {
      if (!caretEl) return null;
      const wordEl = wordRefs.current.get(wordIndex);
      if (!wordEl) return null;

      const wordChars = [...wordStr];
      let left = wordEl.offsetLeft;
      let top = wordEl.offsetTop;
      let width = 16;
      let height = wordEl.offsetHeight || 32;

      if (wordChars.length > 0) {
        if (typedLen > wordChars.length) {
          const extraIdx = typedLen - wordChars.length - 1;
          const extraEl = letterRefs.current.get(`${wordIndex}-extra-${extraIdx}`);
          if (extraEl) {
            left = wordEl.offsetLeft + extraEl.offsetLeft + extraEl.offsetWidth;
            top = wordEl.offsetTop + extraEl.offsetTop;
            width = extraEl.offsetWidth || 16;
            height = extraEl.offsetHeight || 32;
          }
        } else if (typedLen >= wordChars.length) {
          const lastEl = letterRefs.current.get(`${wordIndex}-${wordChars.length - 1}`);
          if (lastEl) {
            left = wordEl.offsetLeft + lastEl.offsetLeft + lastEl.offsetWidth;
            top = wordEl.offsetTop + lastEl.offsetTop;
            width = lastEl.offsetWidth || 16;
            height = lastEl.offsetHeight || 32;
          }
        } else {
          const letterEl = letterRefs.current.get(`${wordIndex}-${typedLen}`);
          if (letterEl) {
            left = wordEl.offsetLeft + letterEl.offsetLeft;
            top = wordEl.offsetTop + letterEl.offsetTop;
            width = letterEl.offsetWidth || 16;
            height = letterEl.offsetHeight || 32;
          }
        }
      }

      caretEl.style.left = `${left}px`;
      caretEl.style.top = `${top}px`;
      caretEl.style.width = `${width}px`;
      caretEl.style.height = `${height}px`;
      return left;
    },
    [],
  );

  const displayedWords = useMemo(() => {
    if (config.mode === "zen") {
      return snapshot.typedWords.map((w) => w);
    }
    return snapshot.words;
  }, [config.mode, snapshot.typedWords, snapshot.words]);

  const { handleKeyAudio } = useTypingAudio({
    soundVolume: config.soundVolume,
    playSoundOnClick: config.playSoundOnClick,
    playSoundOnError: config.playSoundOnError,
    playTimeWarning: config.playTimeWarning,
    isRunning: snapshot.status === "running",
    remainingSeconds: snapshot.remainingSeconds,
  });

  const paceWpm = resolvePaceWpm(config.paceCaret, config.paceCaretCustomSpeed);
  const paceCursor = usePaceCaret({
    enabled: config.paceCaret !== "off" && config.mode !== "zen",
    isRunning: snapshot.status === "running",
    words: displayedWords,
    targetWpm: paceWpm,
    repeatedPace: config.repeatedPace,
  });

  useLayoutEffect(() => {
    void config.fontSize;
    void config.fontFamily;
    void config.maxLineWidth;
    const activeTyped = snapshot.typedWords[snapshot.activeWordIndex] ?? "";
    const activeWord = displayedWords[snapshot.activeWordIndex] ?? "";

    const caretLeft = positionCaretElement(
      caretRef.current,
      snapshot.activeWordIndex,
      [...activeTyped].length,
      activeWord,
    );

    const container = wordsContainerRef.current;
    const viewport = viewportRef.current;
    if (!container || !viewport) return;

    if (config.tapeMode !== "off") {
      viewport.style.height = "auto";
      const anchorX = ((container.clientWidth || 600) * config.tapeMargin) / 100;
      const tx = caretLeft !== null ? Math.max(0, caretLeft - anchorX) : 0;
      container.style.transform = `translateX(-${tx}px)`;
      return;
    }

    if (config.showAllLines) {
      viewport.style.height = "auto";
      container.style.transform = "translateY(0px)";
      return;
    }

    const word0 = wordRefs.current.get(0);
    if (!word0) return;
    const y0 = word0.offsetTop;
    let y1: number | null = null;
    let y2: number | null = null;
    let y3: number | null = null;

    for (let i = 1; i < displayedWords.length; i++) {
      const el = wordRefs.current.get(i);
      if (!el) continue;
      const y = el.offsetTop;
      if (y1 === null && y > y0) y1 = y;
      else if (y1 !== null && y2 === null && y > y1) y2 = y;
      else if (y2 !== null && y3 === null && y > y2) {
        y3 = y;
        break;
      }
    }

    const lineHeight = y1 !== null ? y1 - y0 : (word0.offsetHeight || 36) + 16;
    const height3Lines = y3 !== null ? y3 - y0 : lineHeight * 3;
    viewport.style.height = `${height3Lines}px`;

    const activeEl = wordRefs.current.get(snapshot.activeWordIndex);
    const ty = activeEl && y1 !== null && activeEl.offsetTop > y1 ? activeEl.offsetTop - y1 : 0;
    container.style.transform = `translateY(-${ty}px)`;
  }, [
    snapshot.activeWordIndex,
    snapshot.typedWords,
    displayedWords,
    config.showAllLines,
    config.tapeMode,
    config.tapeMargin,
    config.fontSize,
    config.fontFamily,
    config.maxLineWidth,
    positionCaretElement,
  ]);

  useLayoutEffect(() => {
    if (!paceCursor) return;
    const w = displayedWords[paceCursor.wordIndex] ?? "";
    positionCaretElement(
      paceCaretRef.current,
      paceCursor.wordIndex,
      paceCursor.charIndex,
      w,
    );
  }, [paceCursor, displayedWords, positionCaretElement]);

  const handleRestartRequest = useCallback(() => {
    if (isNoQuitActive(config.funbox, snapshot.status === "running")) {
      return;
    }
    setTabArmed(false);
    resetTest();
  }, [config.funbox, snapshot.status, resetTest]);

  const handleTabKey = useCallback(() => {
    setTabArmed(true);
    if (tabArmTimerRef.current) clearTimeout(tabArmTimerRef.current);
    tabArmTimerRef.current = setTimeout(() => {
      setTabArmed(false);
    }, 2000);
  }, []);

  const funboxClasses = getFunboxContainerClasses(config.funbox).join(" ");
  const maxWidthStyle =
    config.maxLineWidth > 0 ? { maxWidth: `${config.maxLineWidth}ch` } : undefined;
  const activeWord = snapshot.activeWordIndex;
  const lastIndex = displayedWords.length - 1;
  const noQuit = isNoQuitActive(config.funbox, snapshot.status === "running");
  const activeTargetWord = displayedWords[activeWord] ?? "";
  const activeTypedWord = snapshot.typedWords[activeWord] ?? "";
  const nextExpectedChar =
    activeTypedWord.length >= activeTargetWord.length
      ? " "
      : activeTargetWord[activeTypedWord.length] ?? "";

  return (
    <div
      className="flex flex-col items-center gap-4 w-full mx-auto"
      style={maxWidthStyle}
    >
      <TestModesNotice
        difficulty={config.difficulty}
        blindMode={config.blindMode}
        funbox={config.funbox}
        minWpm={config.minWpm}
        minWpmCustomSpeed={config.minWpmCustomSpeed}
        minAcc={config.minAcc}
        minAccCustom={config.minAccCustom}
        quoteSource={initialGeneration.quote?.source}
      />

      <LiveStats
        isRunning={isTypingStarted}
        mode={config.mode}
        timeLimitSeconds={
          config.mode === "time"
            ? config.time
            : config.mode === "custom" && customText.limit.mode === "time"
              ? customText.limit.value
              : 0
        }
        remainingSeconds={snapshot.remainingSeconds}
        elapsedSeconds={snapshot.elapsedSeconds}
        activeWordIndex={snapshot.activeWordIndex}
        totalWords={displayedWords.length}
        liveWpm={snapshot.liveWpm}
        liveAcc={snapshot.liveAcc}
        liveBurst={snapshot.liveRaw}
        timerStyle={config.timerStyle}
        timerColor={config.timerColor}
        timerOpacity={config.timerOpacity}
        liveSpeedStyle={config.liveSpeedStyle}
        liveAccStyle={config.liveAccStyle}
        liveBurstStyle={config.liveBurstStyle}
        speedUnit={config.typingSpeedUnit}
        alwaysShowDecimalPlaces={config.alwaysShowDecimalPlaces}
      />

      <div
        ref={viewportRef}
        onClick={focusTypingInput}
        className="relative w-full overflow-hidden select-none cursor-text"
        style={{ height: "9.5rem" }}
      >
        <WordsInput
          ref={inputRef}
          quickRestart={config.quickRestart}
          layout={config.layout}
          oppositeShiftMode={config.oppositeShiftMode}
          tabArmed={tabArmed}
          onTabKey={handleTabKey}
          onPhysicalKeyPress={(code) => {
            if (config.keymapMode !== "react") return;
            setActiveKeyPress({ code, hasError: false });
            if (keyFlashTimerRef.current) clearTimeout(keyFlashTimerRef.current);
            keyFlashTimerRef.current = setTimeout(() => setActiveKeyPress(null), 160);
          }}
          onRestart={handleRestartRequest}
          onBailOut={() => engineRef.current?.bailOut()}
          onInsertText={(text) => {
            markTypingPulse();
            const expected = activeTargetWord[[...activeTypedWord].length];
            const firstInserted = [...text][0];
            const hasErr =
              config.mode !== "zen" &&
              firstInserted !== undefined &&
              expected !== firstInserted;
            handleKeyAudio(hasErr);
            engineRef.current?.insertText(text);
          }}
          onBackspace={() => {
            markTypingPulse();
            handleKeyAudio(false);
            engineRef.current?.backspace();
          }}
          onDeleteWord={() => {
            markTypingPulse();
            handleKeyAudio(false);
            engineRef.current?.deleteWordBackward();
          }}
          onSpace={() => {
            markTypingPulse();
            const hasErr =
              config.mode !== "zen" && activeTypedWord !== activeTargetWord;
            handleKeyAudio(hasErr);
            engineRef.current?.space();
          }}
          onCompositionStart={() => {
            markTypingPulse();
            engineRef.current?.compositionStart();
          }}
          onCompositionUpdate={(text) => {
            markTypingPulse();
            engineRef.current?.compositionUpdate(text);
          }}
          onCompositionEnd={(text) => {
            markTypingPulse();
            engineRef.current?.compositionEnd(text);
          }}
          onFocusChange={(focused) => {
            setIsFocused(focused);
            if (focused) scheduleInactivityBlur();
          }}
        />

        <FocusOverlay
          isFocused={isFocused}
          showWarning={config.showOutOfFocusWarning}
          onFocus={focusTypingInput}
        />

        <div
          ref={wordsContainerRef}
          className={`relative flex ${
            config.tapeMode !== "off" ? "flex-nowrap whitespace-nowrap" : "flex-wrap"
          } tracking-wider gap-x-4 gap-y-4 transition-all ${
            config.smoothLineScroll ? "duration-200" : "duration-0"
          } ease-out ${funboxClasses} ${
            !isFocused && config.showOutOfFocusWarning
              ? "blur-[3.5px] opacity-35"
              : "opacity-100"
          }`}
          style={{
            fontSize: `${config.fontSize}rem`,
            fontFamily: 'var(--font-typing, "Roboto Mono", monospace)',
            lineHeight: 1.45,
            color: "var(--sub-color)",
          }}
        >
          <PaceCaret
            ref={paceCaretRef}
            visible={isFocused && paceCursor !== null}
            styleType={config.paceCaretStyle}
          />

          <Caret
            ref={caretRef}
            visible={isFocused}
            isTyping={isTypingActive}
            styleType={config.caretStyle}
            smoothSpeed={config.smoothCaret}
          />

          {displayedWords.map((word, index) => {
            const isHighlightedWord =
              (config.highlightMode === "word" && index === activeWord) ||
              (config.highlightMode === "next_word" && index === activeWord + 1) ||
              (config.highlightMode === "next_two_words" &&
                (index === activeWord + 1 || index === activeWord + 2)) ||
              (config.highlightMode === "next_three_words" &&
                index >= activeWord + 1 &&
                index <= activeWord + 3);

            return (
              <Word
                key={index}
                wordIndex={index}
                targetWord={word || "\u200B"}
                typedWord={snapshot.typedWords[index] ?? ""}
                isActive={index === activeWord}
                isWordCommitted={
                  index < activeWord ||
                  (snapshot.status !== "idle" &&
                    snapshot.status !== "running" &&
                    index <= lastIndex &&
                    (snapshot.typedWords[index]?.length ?? 0) > 0)
                }
                isHiddenByFunbox={isWordHiddenByFunbox(
                  index,
                  activeWord,
                  snapshot.status === "running",
                  config.funbox,
                )}
                blindMode={config.blindMode}
                hideExtraLetters={config.hideExtraLetters}
                colorfulMode={config.colorfulMode}
                highlightMode={config.highlightMode}
                isHighlightedWord={isHighlightedWord}
                typedEffect={config.typedEffect}
                registerWordRef={registerWordRef}
                registerLetterRef={registerLetterRef}
              />
            );
          })}
        </div>
      </div>

      <CompositionDisplay
        text={snapshot.composingText}
        mode={config.compositionDisplay}
      />

      <TestKeymap
        keymapMode={config.keymapMode}
        keymapLayout={config.keymapLayout}
        activeLayout={config.layout}
        keymapStyle={config.keymapStyle}
        keymapLegendStyle={config.keymapLegendStyle}
        keymapShowTopRow={config.keymapShowTopRow}
        keymapSize={config.keymapSize}
        nextChar={nextExpectedChar}
        activeKeyCode={activeKeyPress?.code ?? null}
        activeKeyError={activeKeyPress?.hasError ?? false}
      />

      <div
        className={`flex items-center gap-3 transition-opacity duration-200 ${
          isTypingStarted ? "opacity-0 pointer-events-none" : "opacity-100"
        }`}
      >
        <TestReset handleTestReset={handleRestartRequest} disabled={noQuit} />
        {tabArmed && (
          <span
            className="text-xs font-mono px-2 py-0.5 rounded"
            style={{
              backgroundColor: "var(--sub-alt-color)",
              color: "var(--main-color)",
            }}
          >
            press enter to restart
          </span>
        )}
      </div>
    </div>
  );
};

export default TypingScreen;
