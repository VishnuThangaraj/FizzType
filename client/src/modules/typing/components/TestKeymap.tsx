import { useMemo } from "react";
import {
  KEYBOARD_ROW_CODES,
  getLayoutSpec,
  type KeyPair,
} from "@fizztype/shared";

export type KeymapMode = "off" | "static" | "react" | "next";
export type KeymapStyle =
  | "staggered"
  | "alice"
  | "matrix"
  | "split"
  | "split_matrix"
  | "steno"
  | "steno_matrix";
export type KeymapLegendStyle = "lowercase" | "uppercase" | "blank" | "dynamic";
export type KeymapShowTopRow = "always" | "layout" | "never";

export interface TestKeymapProps {
  keymapMode: KeymapMode;
  keymapLayout: string;
  activeLayout: string;
  keymapStyle: KeymapStyle;
  keymapLegendStyle: KeymapLegendStyle;
  keymapShowTopRow: KeymapShowTopRow;
  keymapSize: number;
  nextChar: string;
  activeKeyCode: string | null;
  activeKeyError: boolean;
}

const ROW_SPLIT_INDEX: Record<"row1" | "row2" | "row3" | "row4", number> = {
  row1: 6,
  row2: 5,
  row3: 5,
  row4: 5,
};

function resolveKeyLegend(
  pair: KeyPair,
  legendStyle: KeymapLegendStyle,
  showShifted: boolean,
): string {
  if (legendStyle === "blank") return "";
  if (legendStyle === "uppercase") return pair[1] || pair[0].toUpperCase();
  if (legendStyle === "dynamic") {
    return showShifted ? pair[1] || pair[0].toUpperCase() : pair[0];
  }
  return pair[0];
}

export const TestKeymap = ({
  keymapMode,
  keymapLayout,
  activeLayout,
  keymapStyle,
  keymapLegendStyle,
  keymapShowTopRow,
  keymapSize,
  nextChar,
  activeKeyCode,
  activeKeyError,
}: TestKeymapProps) => {
  const effectiveLayoutId = useMemo(() => {
    if (keymapLayout === "overrideSync") {
      return activeLayout === "default" ? "qwerty" : activeLayout;
    }
    return keymapLayout;
  }, [keymapLayout, activeLayout]);

  if (keymapMode === "off") return null;

  const spec = getLayoutSpec(effectiveLayoutId);
  const showTopRow =
    keymapShowTopRow === "always" ||
    (keymapShowTopRow === "layout" && spec.id !== "qwerty");

  const rowOrder: Array<"row1" | "row2" | "row3" | "row4"> = showTopRow
    ? ["row1", "row2", "row3", "row4"]
    : ["row2", "row3", "row4"];

  const nextRequiresShift =
    nextChar.length === 1 &&
    nextChar !== nextChar.toLowerCase() &&
    nextChar === nextChar.toUpperCase();

  const isSplit =
    keymapStyle === "split" ||
    keymapStyle === "split_matrix" ||
    keymapStyle === "alice" ||
    keymapStyle === "steno" ||
    keymapStyle === "steno_matrix";

  const isStaggered = keymapStyle === "staggered" || keymapStyle === "split" || keymapStyle === "alice";
  const staggerOffsets: Record<string, string> = {
    row1: "0rem",
    row2: "0.75rem",
    row3: "1.1rem",
    row4: "1.65rem",
  };

  return (
    <div
      data-keymap-style={keymapStyle}
      data-keymap-mode={keymapMode}
      data-keymap-layout={spec.id}
      aria-label="Visual keyboard map"
      className="flex flex-col items-center gap-1.5 select-none pt-3 font-mono origin-top"
      style={{
        transform: `scale(${keymapSize})`,
        fontFamily: 'var(--font-typing, "Roboto Mono", monospace)',
      }}
    >
      {rowOrder.map((rowKey) => {
        const pairs = spec.keys[rowKey];
        const codes = KEYBOARD_ROW_CODES[rowKey];
        const splitAt = ROW_SPLIT_INDEX[rowKey];

        return (
          <div
            key={rowKey}
            className="flex items-center justify-center gap-1.5"
            style={{
              paddingLeft: isStaggered && !isSplit ? staggerOffsets[rowKey] : undefined,
            }}
          >
            {pairs.map((pair, idx) => {
              const code = codes[idx] ?? `${rowKey}-${idx}`;
              const isNextTarget =
                keymapMode === "next" &&
                nextChar.length > 0 &&
                (pair[0] === nextChar || pair[1] === nextChar);
              const isReactTarget =
                keymapMode === "react" &&
                activeKeyCode !== null &&
                activeKeyCode === code;

              const highlighted = isNextTarget || isReactTarget;
              const isErrorHighlight = isReactTarget && activeKeyError;

              const bg = highlighted
                ? isErrorHighlight
                  ? "var(--error-color)"
                  : "var(--main-color)"
                : "var(--sub-alt-color)";
              const color = highlighted ? "var(--bg-color)" : "var(--sub-color)";

              return (
                <div key={code} className="flex items-center">
                  {isSplit && idx === splitAt && <div className="w-6 shrink-0" />}
                  <div
                    data-key-code={code}
                    data-key-active={highlighted ? "true" : "false"}
                    className={`w-8 h-8 rounded flex items-center justify-center text-xs transition-colors duration-75 ${
                      keymapStyle === "alice" && idx < splitAt
                        ? "-rotate-2"
                        : keymapStyle === "alice"
                          ? "rotate-2"
                          : ""
                    }`}
                    style={{ backgroundColor: bg, color }}
                  >
                    {resolveKeyLegend(
                      pair,
                      keymapLegendStyle,
                      keymapLegendStyle === "dynamic" && nextRequiresShift,
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        );
      })}

      {/* Spacebar row */}
      <div className="flex items-center justify-center pt-0.5">
        <div
          data-key-code="Space"
          data-key-active={
            (keymapMode === "next" && nextChar === " ") ||
            (keymapMode === "react" && activeKeyCode === "Space")
              ? "true"
              : "false"
          }
          className="h-8 w-52 rounded flex items-center justify-center text-[10px] transition-colors duration-75"
          style={{
            backgroundColor:
              (keymapMode === "next" && nextChar === " ") ||
              (keymapMode === "react" && activeKeyCode === "Space")
                ? "var(--main-color)"
                : "var(--sub-alt-color)",
            color:
              (keymapMode === "next" && nextChar === " ") ||
              (keymapMode === "react" && activeKeyCode === "Space")
                ? "var(--bg-color)"
                : "var(--sub-color)",
          }}
        >
          {keymapLegendStyle === "blank" ? "" : spec.id}
        </div>
      </div>
    </div>
  );
};
