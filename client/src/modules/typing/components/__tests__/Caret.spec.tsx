import { describe, expect, it } from "vitest";
import { render, screen } from "@testing-library/react";
import { Caret, type CaretStyleType } from "../Caret";
import { computePacePositionAtElapsed } from "../../hooks/use-pace-caret";

describe("Caret styles & PaceCaret math (P5-T03)", () => {
  it("renders all 7 visible caret styles and hides when off", () => {
    const styles: CaretStyleType[] = [
      "default",
      "block",
      "outline",
      "underline",
      "carrot",
      "banana",
      "monkey",
    ];

    for (const styleType of styles) {
      const { unmount } = render(
        <Caret
          visible={true}
          isTyping={false}
          styleType={styleType}
          smoothSpeed="medium"
        />,
      );
      expect(screen.getByTestId("typing-caret")).toHaveAttribute(
        "data-caret-style",
        styleType,
      );
      unmount();
    }

    const { container } = render(
      <Caret
        visible={true}
        isTyping={false}
        styleType="off"
        smoothSpeed="off"
      />,
    );
    expect(container.firstChild).toBeNull();
  });

  it("advances PaceCaret monotonically at 60 WPM (5 chars/sec)", () => {
    const words = ["hello", "world", "today"];
    // At 60 WPM -> 5 chars/sec -> after 1000ms = 5 chars -> end of "hello" (index 0, char 5)
    expect(computePacePositionAtElapsed(words, 60, 1000, false)).toEqual({
      wordIndex: 0,
      charIndex: 5,
    });
    // After 1400ms = 7 chars -> word 1 ("world"), charIndex 1 (5 chars + 1 space + 1)
    expect(computePacePositionAtElapsed(words, 60, 1400, false)).toEqual({
      wordIndex: 1,
      charIndex: 1,
    });
  });
});
