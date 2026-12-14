import { describe, expect, it } from "vitest";
import { render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import App from "../App";
import { ThemeProvider } from "../shared/context";
import { TypingProvider } from "../modules/typing/context";

describe("App smoke", () => {
  it("renders FizzType logo and initial typing words", async () => {
    render(
      <ThemeProvider>
        <TypingProvider>
          <MemoryRouter initialEntries={["/"]}>
            <App />
          </MemoryRouter>
        </TypingProvider>
      </ThemeProvider>,
    );

    expect(
      await screen.findByRole("img", { name: "BrandIcon" }),
    ).toBeInTheDocument();
    expect(await screen.findByRole("button", { name: "15" })).toBeInTheDocument();
  });
});
