import { forwardRef, useRef } from "react";

export interface WordsInputProps {
  disabled?: boolean;
  quickRestart: "off" | "tab" | "esc" | "enter";
  tabArmed: boolean;
  onTabKey: () => void;
  onRestart: () => void;
  onBailOut: () => void;
  onInsertText: (text: string) => void;
  onBackspace: () => void;
  onDeleteWord: () => void;
  onSpace: () => void;
  onCompositionStart: () => void;
  onCompositionUpdate: (text: string) => void;
  onCompositionEnd: (text: string) => void;
  onFocusChange: (focused: boolean) => void;
  onPhysicalKeyPress?: (code: string, shiftKey: boolean) => void;
}

export const WordsInput = forwardRef<HTMLTextAreaElement, WordsInputProps>(
  function WordsInput(
    {
      disabled = false,
      quickRestart,
      tabArmed,
      onTabKey,
      onRestart,
      onBailOut,
      onInsertText,
      onBackspace,
      onDeleteWord,
      onSpace,
      onCompositionStart,
      onCompositionUpdate,
      onCompositionEnd,
      onFocusChange,
      onPhysicalKeyPress,
    },
    ref,
  ) {
    const isComposingRef = useRef(false);

    return (
      <textarea
        id="wordsInput"
        ref={ref}
        aria-label="Typing test input"
        autoCapitalize="off"
        autoComplete="off"
        autoCorrect="off"
        spellCheck={false}
        disabled={disabled}
        rows={1}
        className="absolute left-0 top-0 h-6 w-2 opacity-0 pointer-events-none resize-none overflow-hidden"
        onFocus={() => onFocusChange(true)}
        onBlur={() => onFocusChange(false)}
        onPaste={(e) => e.preventDefault()}
        onCompositionStart={() => {
          isComposingRef.current = true;
          onCompositionStart();
        }}
        onCompositionUpdate={(e) => {
          onCompositionUpdate(e.data ?? "");
        }}
        onCompositionEnd={(e) => {
          isComposingRef.current = false;
          const committed = e.data || e.currentTarget.value;
          e.currentTarget.value = "";
          onCompositionEnd(committed);
        }}
        onBeforeInput={(e) => {
          if (isComposingRef.current) return;
          const nativeEv = e.nativeEvent as InputEvent;
          if (nativeEv.inputType === "deleteContentBackward") {
            e.preventDefault();
            onBackspace();
          } else if (nativeEv.inputType === "deleteWordBackward") {
            e.preventDefault();
            onDeleteWord();
          }
        }}
        onInput={(e) => {
          if (isComposingRef.current) return;
          const value = e.currentTarget.value;
          e.currentTarget.value = "";
          if (value.length > 0) {
            onInsertText(value);
          }
        }}
        onKeyDown={(e) => {
          onPhysicalKeyPress?.(e.code, e.shiftKey);

          if (e.key === "Tab") {
            e.preventDefault();
            if (quickRestart === "tab") {
              onRestart();
            } else {
              onTabKey();
            }
            return;
          }

          if (e.key === "Enter") {
            if (tabArmed || quickRestart === "enter") {
              e.preventDefault();
              onRestart();
              return;
            }
            if (e.shiftKey) {
              e.preventDefault();
              onBailOut();
              return;
            }
          }

          if (isComposingRef.current) return;

          if (e.key === "Backspace") {
            e.preventDefault();
            if (e.ctrlKey || e.altKey || e.metaKey) {
              onDeleteWord();
            } else {
              onBackspace();
            }
            return;
          }

          // Ignore browser/OS modifier shortcuts (Ctrl+C, Cmd+R, etc.)
          if (e.ctrlKey || e.metaKey || e.altKey) {
            return;
          }

          if (e.key === " ") {
            e.preventDefault();
            onSpace();
          }
        }}
      />
    );
  },
);
