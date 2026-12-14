import { describe, expect, it } from "vitest";
import { render, screen } from "@testing-library/react";
import { LiveStats } from "../LiveStats";

describe("LiveStats display modes (P5-T04)", () => {
  it("renders bar, mini, text, speed units, and words counter", () => {
    const { rerender } = render(
      <LiveStats
        isRunning={true}
        mode="time"
        timeLimitSeconds={15}
        remainingSeconds={10}
        elapsedSeconds={5}
        activeWordIndex={3}
        totalWords={100}
        liveWpm={80}
        liveAcc={96.5}
        liveBurst={90}
        timerStyle="bar"
        timerColor="main"
        timerOpacity="1"
        liveSpeedStyle="mini"
        liveAccStyle="text"
        liveBurstStyle="off"
        speedUnit="wpm"
        alwaysShowDecimalPlaces={false}
      />,
    );

    expect(screen.getByTestId("live-timer-bar")).toBeInTheDocument();
    expect(screen.queryByTestId("live-timer-display")).not.toBeInTheDocument();
    expect(screen.getByTestId("live-speed-display")).toHaveTextContent("80wpm");
    expect(screen.getByTestId("live-acc-display")).toHaveTextContent("97%");

    rerender(
      <LiveStats
        isRunning={true}
        mode="words"
        timeLimitSeconds={0}
        remainingSeconds={null}
        elapsedSeconds={5}
        activeWordIndex={3}
        totalWords={25}
        liveWpm={60}
        liveAcc={96.5}
        liveBurst={70}
        timerStyle="mini"
        timerColor="text"
        timerOpacity="0.75"
        liveSpeedStyle="text"
        liveAccStyle="off"
        liveBurstStyle="mini"
        speedUnit="cpm"
        alwaysShowDecimalPlaces={true}
      />,
    );

    expect(screen.getByTestId("live-timer-display")).toHaveTextContent("4/25");
    expect(screen.getByTestId("live-speed-display")).toHaveTextContent("300.00cpm");
    expect(screen.getByTestId("live-burst-display")).toHaveTextContent("350.00cpm");
  });
});
