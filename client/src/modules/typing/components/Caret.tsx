import { forwardRef } from "react";

export type CaretStyleType =
  | "off"
  | "default"
  | "block"
  | "outline"
  | "underline"
  | "carrot"
  | "banana"
  | "monkey";

export type SmoothCaretSpeed = "off" | "slow" | "medium" | "fast";

interface CaretProps {
  visible: boolean;
  isTyping: boolean;
  styleType: CaretStyleType;
  smoothSpeed: SmoothCaretSpeed;
  color?: string;
  testId?: string;
}

const SMOOTH_MS: Record<SmoothCaretSpeed, number> = {
  off: 0,
  fast: 50,
  medium: 100,
  slow: 150,
};

export const Caret = forwardRef<HTMLDivElement, CaretProps>(function Caret(
  {
    visible,
    isTyping,
    styleType,
    smoothSpeed,
    color = "var(--caret-color)",
    testId = "typing-caret",
  },
  ref,
) {
  if (!visible || styleType === "off") return null;

  const durationMs = SMOOTH_MS[smoothSpeed];
  const blinkClass = !isTyping ? "animate-caret-blink" : "";
  const transition =
    durationMs > 0
      ? `left ${durationMs}ms ease-out, top ${durationMs}ms ease-out`
      : "none";

  if (styleType === "carrot" || styleType === "banana" || styleType === "monkey") {
    const emoji =
      styleType === "carrot" ? "🥕" : styleType === "banana" ? "🍌" : "🐒";
    return (
      <div
        ref={ref}
        data-testid={testId}
        data-caret-style={styleType}
        aria-hidden="true"
        className={`absolute pointer-events-none z-10 flex items-center justify-center leading-none select-none ${blinkClass}`}
        style={{
          left: "0px",
          top: "0px",
          height: "32px",
          fontSize: "22px",
          transform: "translateX(-35%)",
          transition,
        }}
      >
        {emoji}
      </div>
    );
  }

  if (styleType === "block") {
    return (
      <div
        ref={ref}
        data-testid={testId}
        data-caret-style={styleType}
        aria-hidden="true"
        className={`absolute pointer-events-none z-0 rounded-[2px] opacity-35 ${blinkClass}`}
        style={{
          left: "0px",
          top: "0px",
          width: "16px",
          height: "32px",
          backgroundColor: color,
          transition,
        }}
      />
    );
  }

  if (styleType === "outline") {
    return (
      <div
        ref={ref}
        data-testid={testId}
        data-caret-style={styleType}
        aria-hidden="true"
        className={`absolute pointer-events-none z-10 rounded-[2px] border-2 ${blinkClass}`}
        style={{
          left: "0px",
          top: "0px",
          width: "16px",
          height: "32px",
          borderColor: color,
          transition,
        }}
      />
    );
  }

  if (styleType === "underline") {
    return (
      <div
        ref={ref}
        data-testid={testId}
        data-caret-style={styleType}
        aria-hidden="true"
        className={`absolute pointer-events-none z-10 rounded-full ${blinkClass}`}
        style={{
          left: "0px",
          top: "0px",
          width: "16px",
          height: "32px",
          transition,
        }}
      >
        <div
          className="absolute bottom-0 left-0 right-0 h-[3px] rounded-full"
          style={{ backgroundColor: color }}
        />
      </div>
    );
  }

  return (
    <div
      ref={ref}
      data-testid={testId}
      data-caret-style="default"
      aria-hidden="true"
      className="absolute pointer-events-none z-10 flex items-center"
      style={{
        left: "0px",
        top: "0px",
        height: "32px",
        transition,
      }}
    >
      <div
        className={`w-[2.5px] h-[84%] rounded-full ${blinkClass}`}
        style={{ backgroundColor: color }}
      />
    </div>
  );
});
