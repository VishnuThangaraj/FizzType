import { describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { TypingProvider } from "../../context";
import { ThemeProvider } from "../../../../shared/context";
import TypingScreen from "../TypingScreen";
import { Word } from "../Word";

const stableRegWord = () => {};
const stableRegLetter0 = () => {};

describe("TypingArea & Word virtualization (P5-T01)", () => {
  it("re-renders only the active memoized Word when its props change", () => {
    const word1LetterRefSpy = vi.fn();

    const Harness = ({ activeTyped }: { activeTyped: string }) => {
      return (
        <div>
          <Word
            wordIndex={0}
            targetWord="alpha"
            typedWord={activeTyped}
            isActive={true}
            isWordCommitted={false}
            isHiddenByFunbox={false}
            blindMode={false}
            hideExtraLetters={false}
            colorfulMode={false}
            highlightMode="letter"
            isHighlightedWord={false}
            typedEffect="none"
            registerWordRef={stableRegWord}
            registerLetterRef={stableRegLetter0}
          />
          <Word
            wordIndex={1}
            targetWord="beta"
            typedWord=""
            isActive={false}
            isWordCommitted={false}
            isHiddenByFunbox={false}
            blindMode={false}
            hideExtraLetters={false}
            colorfulMode={false}
            highlightMode="letter"
            isHighlightedWord={false}
            typedEffect="none"
            registerWordRef={stableRegWord}
            registerLetterRef={word1LetterRefSpy}
          />
        </div>
      );
    };

    const { rerender } = render(<Harness activeTyped="a" />);
    const initialCalls = word1LetterRefSpy.mock.calls.length;
    expect(initialCalls).toBe(4); // "beta" has 4 letters
    rerender(<Harness activeTyped="al" />);
    expect(word1LetterRefSpy).toHaveBeenCalledTimes(initialCalls);
  });

  it("handles typing, Ctrl+C exclusion, IME composition, and Tab > Enter restart", async () => {
    const user = userEvent.setup();
    render(
      <ThemeProvider>
        <TypingProvider>
          <TypingScreen />
        </TypingProvider>
      </ThemeProvider>,
    );

    const input = screen.getByLabelText("Typing test input");
    await user.click(input);
    await user.type(input, "a");

    // Ctrl+C should not inject 'c'
    fireEvent.keyDown(input, { key: "c", ctrlKey: true });

    // IME composition displays CompositionDisplay
    fireEvent.compositionStart(input);
    fireEvent.compositionUpdate(input, { data: "か" });
    expect(screen.getByTestId("composition-display")).toHaveTextContent("か");
    fireEvent.compositionEnd(input, { data: "か" });
    expect(screen.queryByTestId("composition-display")).not.toBeInTheDocument();

    // Tab arms restart prompt, Enter confirms restart
    fireEvent.keyDown(input, { key: "Tab" });
    expect(screen.getByText(/press enter to restart/i)).toBeInTheDocument();
    fireEvent.keyDown(input, { key: "Enter" });
    expect(screen.queryByText(/press enter to restart/i)).not.toBeInTheDocument();
  });
});
