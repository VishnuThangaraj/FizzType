import { describe, expect, it, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import type { EventLog } from "@fizztype/shared";
import { ThemeProvider } from "../../../../shared/context";
import { TypingProvider } from "../../context";
import type { TypingResultData } from "../../types/typing.types";
import TypingResult from "../TypingResult";

function makeSampleEventLog(): EventLog {
  return {
    targetWords: ["alpha", "beta", "gamma"],
    events: [
      { type: "timerStart", timestamp: 1000 },
      { type: "input", timestamp: 1100, data: "a" },
      { type: "input", timestamp: 1200, data: "l" },
      { type: "input", timestamp: 1300, data: "x" },
      { type: "input", timestamp: 1400, data: "h" },
      { type: "input", timestamp: 1500, data: "a" },
      { type: "space", timestamp: 1600 },
      { type: "input", timestamp: 1800, data: "b" },
      { type: "input", timestamp: 1900, data: "e" },
      { type: "input", timestamp: 2000, data: "t" },
      { type: "input", timestamp: 2100, data: "a" },
      { type: "space", timestamp: 2200 },
      { type: "timerEnd", timestamp: 2500 },
    ],
    mode: "words",
    mode2: "3",
    startedAt: 1000,
    endedAt: 2500,
    bailedOut: false,
  };
}

function makeSampleResult(overrides: Partial<TypingResultData> = {}): TypingResultData {
  return {
    wpm: 35,
    raw: 38,
    accuracy: 92,
    characters: {
      correct: 8,
      incorrect: 1,
      extra: 0,
      missed: 0,
    },
    consistency: 85,
    time: 120,
    testType: {
      mode: "time",
      amount: "120",
      language: "english",
    },
    history: [
      { second: 1, wpm: 32, raw: 36, errors: 1 },
      { second: 2, wpm: 35, raw: 38, errors: 0 },
    ],
    eventLog: makeSampleEventLog(),
    missedWords: ["alpha"],
    checkStatus: "ok",
    ...overrides,
  };
}

function renderResult(result: TypingResultData, onRestart = vi.fn()) {
  return render(
    <ThemeProvider>
      <TypingProvider>
        <MemoryRouter initialEntries={["/"]}>
          <Routes>
            <Route
              path="/"
              element={<TypingResult result={result} onRestart={onRestart} />}
            />
            <Route path="/login" element={<div>Login Page</div>} />
          </Routes>
        </MemoryRouter>
      </TypingProvider>
    </ThemeProvider>,
  );
}

describe("TypingResult (P5-T05)", () => {
  it("formats 120s session time as 00:02:00 session and scales chart naturally for 35 WPM", () => {
    const { container } = renderResult(makeSampleResult({ time: 120, wpm: 35, raw: 38 }));
    expect(screen.getByText("00:02:00 session")).toBeInTheDocument();

    const svg = container.querySelector("svg[data-y-max]");
    expect(svg).not.toBeNull();
    const yMax = Number(svg?.getAttribute("data-y-max"));
    expect(yMax).toBeGreaterThanOrEqual(38);
    expect(yMax).toBeLessThanOrEqual(60);
  });

  it("toggles words history and replay player, and opens practice words modal", async () => {
    const user = userEvent.setup();
    renderResult(makeSampleResult());

    await user.click(screen.getByRole("button", { name: "Toggle words history" }));
    expect(screen.getByLabelText("Words history")).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "Watch replay" }));
    expect(screen.getByLabelText("Test replay")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Play replay" })).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "Practice words" }));
    expect(screen.getByRole("dialog", { name: "Practice words" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Practice missed words (1)" })).toBeEnabled();
  });

  it("navigates to /login and stores last signed-out result", async () => {
    const user = userEvent.setup();
    localStorage.clear();
    renderResult(makeSampleResult());

    await user.click(screen.getByRole("button", { name: "Sign in to save your result" }));
    expect(screen.getByText("Login Page")).toBeInTheDocument();
    expect(localStorage.getItem("fizztype_last_signed_out_result_v1")).toContain('"wpm":35');
  });
});
