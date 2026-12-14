import { beforeEach, describe, expect, it } from "vitest";
import { render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import App from "../App";
import { ThemeProvider } from "../shared/context";
import { TypingProvider } from "../modules/typing/context";
import { encodeTestSettings } from "../modules/typing/url-actions";

describe("App smoke & URL/404 routes", () => {
  beforeEach(() => {
    localStorage.clear();
  });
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

  it("applies ?testSettings= on / mount and renders 404 on unknown routes", async () => {
    const encoded = encodeTestSettings({
      mode: "words",
      mode2: 25,
      language: "spanish",
      punctuation: true,
    });

    const { unmount } = render(
      <ThemeProvider>
        <TypingProvider>
          <MemoryRouter initialEntries={[`/?testSettings=${encoded}`]}>
            <App />
          </MemoryRouter>
        </TypingProvider>
      </ThemeProvider>,
    );

    expect(await screen.findByRole("button", { name: "10" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Change language" })).toHaveTextContent(
      "spanish",
    );
    unmount();

    render(
      <ThemeProvider>
        <TypingProvider>
          <MemoryRouter initialEntries={["/nonexistent-route-xyz"]}>
            <App />
          </MemoryRouter>
        </TypingProvider>
      </ThemeProvider>,
    );

    expect(await screen.findByText("404")).toBeInTheDocument();
    expect(screen.getByText("Page not found")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Back to test" })).toBeInTheDocument();
  });
});
