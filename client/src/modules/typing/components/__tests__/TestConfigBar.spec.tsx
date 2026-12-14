import { describe, expect, it } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { ThemeProvider } from "../../../../shared/context";
import { TypingProvider } from "../../context";
import Typing from "../../pages/Typing";

function renderTypingPage() {
  return render(
    <ThemeProvider>
      <TypingProvider>
        <Typing />
      </TypingProvider>
    </ThemeProvider>,
  );
}

describe("TestConfigBar & Modals (P5-T02)", () => {
  it("switches across all 5 modes and updates sub-options cleanly", async () => {
    const user = userEvent.setup();
    renderTypingPage();

    // Default time mode shows 15/30/60/120 and punctuation/numbers
    expect(screen.getByRole("button", { name: "15" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "punctuation" })).toBeInTheDocument();

    // Switch to words mode -> 10/25/50/100
    await user.click(screen.getByRole("button", { name: "words" }));
    expect(screen.getByRole("button", { name: "10" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "100" })).toBeInTheDocument();

    // Switch to quote mode -> all/short/medium/long/thicc, FilterGroup hidden
    await user.click(screen.getByRole("button", { name: "quote" }));
    expect(screen.getByRole("button", { name: "short" })).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "punctuation" })).not.toBeInTheDocument();

    // Switch to zen mode -> sub-options hidden
    await user.click(screen.getByRole("button", { name: "zen" }));
    expect(screen.queryByRole("button", { name: "short" })).not.toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "punctuation" })).not.toBeInTheDocument();

    // Switch to custom mode -> change button visible
    await user.click(screen.getByRole("button", { name: "custom" }));
    expect(screen.getByRole("button", { name: "change" })).toBeInTheDocument();
  });

  it("opens CustomDurationModal and rejects invalid negative duration then applies valid duration", async () => {
    const user = userEvent.setup();
    renderTypingPage();

    await user.click(screen.getByRole("button", { name: "Custom test duration" }));
    const input = screen.getByLabelText("Custom duration value");
    await user.clear(input);
    await user.type(input, "-5");
    await user.click(screen.getByRole("button", { name: "Apply" }));
    expect(screen.getByRole("alert")).toBeInTheDocument();

    await user.clear(input);
    await user.type(input, "1m 30s");
    await user.click(screen.getByRole("button", { name: "Apply" }));
    expect(screen.getByText("90s")).toBeInTheDocument();
  });

  it("applies custom text with pipe delimiter and generates those words", async () => {
    const user = userEvent.setup();
    const { container } = renderTypingPage();

    await user.click(screen.getByRole("button", { name: "custom" }));
    await user.click(screen.getByRole("button", { name: "change" }));

    const pipeCheckbox = screen.getByLabelText("Pipe delimiter (|)");
    await user.click(pipeCheckbox);

    const textarea = screen.getByLabelText("Custom text content");
    await user.clear(textarea);
    await user.type(textarea, "alpha|beta");
    await user.click(screen.getByRole("button", { name: "Apply" }));

    const wordTexts = Array.from(
      container.querySelectorAll("[data-word-index]"),
    ).map((el) => el.textContent);
    expect(wordTexts).toContain("alpha");
    expect(wordTexts).toContain("beta");
  });

  it("opens LanguageModal, filters languages, and updates active language", async () => {
    const user = userEvent.setup();
    renderTypingPage();

    await user.click(screen.getByRole("button", { name: "Change language" }));
    const search = screen.getByLabelText("Search language");
    await user.type(search, "spanish");
    await user.click(screen.getByRole("button", { name: "spanish" }));

    expect(screen.getByRole("button", { name: "Change language" })).toHaveTextContent("spanish");
  });
});
