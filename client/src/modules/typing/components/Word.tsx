import { memo } from "react";

export interface WordProps {
  wordIndex: number;
  targetWord: string;
  typedWord: string;
  isActive: boolean;
  isWordCommitted: boolean;
  isHiddenByFunbox: boolean;
  blindMode: boolean;
  hideExtraLetters: boolean;
  colorfulMode: boolean;
  highlightMode: "off" | "letter" | "word" | "next_word" | "next_two_words" | "next_three_words";
  isHighlightedWord: boolean;
  typedEffect: "none" | "keep" | "dots";
  registerWordRef: (wordIndex: number, el: HTMLDivElement | null) => void;
  registerLetterRef: (key: string, el: HTMLSpanElement | null) => void;
}

export const Word = memo(function Word({
  wordIndex,
  targetWord,
  typedWord,
  isActive,
  isWordCommitted,
  isHiddenByFunbox,
  blindMode,
  hideExtraLetters,
  colorfulMode,
  highlightMode,
  isHighlightedWord,
  typedEffect,
  registerWordRef,
  registerLetterRef,
}: WordProps) {
  const targetChars = [...targetWord];
  const typedChars = [...typedWord];
  const hasErrorInWord =
    !blindMode && isWordCommitted && typedWord !== targetWord;

  const extraChars =
    !hideExtraLetters && typedChars.length > targetChars.length
      ? typedChars.slice(targetChars.length)
      : [];

  return (
    <div
      ref={(el) => registerWordRef(wordIndex, el)}
      data-word-index={wordIndex}
      className={`flex items-center relative transition-opacity duration-150 ${
        hasErrorInWord ? "underline decoration-2 underline-offset-4" : ""
      } ${isHiddenByFunbox ? "opacity-0" : "opacity-100"}`}
      style={{
        textDecorationColor: hasErrorInWord ? "var(--error-color)" : undefined,
        color: isHighlightedWord ? "var(--text-color)" : undefined,
      }}
    >
      {targetChars.map((letter, letterIndex) => {
        const typedChar = typedChars[letterIndex];
        const isTyped = typedChar !== undefined;
        const isCorrect = isTyped && typedChar === letter;

        let colorVar: string | undefined;
        if (isTyped) {
          if (blindMode || isCorrect) {
            colorVar = colorfulMode ? "var(--main-color)" : "var(--text-color)";
          } else {
            colorVar = colorfulMode
              ? "var(--colorful-error-color)"
              : "var(--error-color)";
          }
        } else if (highlightMode === "letter" && isActive && letterIndex === typedChars.length) {
          colorVar = "var(--text-color)";
        }

        const displayChar =
          typedEffect === "dots" && isTyped ? "•" : letter;

        return (
          <span
            key={letterIndex}
            ref={(el) => registerLetterRef(`${wordIndex}-${letterIndex}`, el)}
            style={colorVar ? { color: colorVar } : undefined}
          >
            {displayChar}
          </span>
        );
      })}

      {extraChars.map((extraChar, extraIdx) => (
        <span
          key={`extra-${extraIdx}`}
          ref={(el) => registerLetterRef(`${wordIndex}-extra-${extraIdx}`, el)}
          style={{
            color: blindMode
              ? "var(--text-color)"
              : colorfulMode
                ? "var(--colorful-error-extra-color)"
                : "var(--error-extra-color)",
          }}
          className="opacity-80"
        >
          {typedEffect === "dots" ? "•" : extraChar}
        </span>
      ))}
    </div>
  );
});
