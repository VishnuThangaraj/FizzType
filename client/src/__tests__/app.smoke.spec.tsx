import { MemoryRouter } from "react-router-dom";
import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import App from "../App";
import { ThemeProvider } from "../shared/context";
import { TypingProvider } from "../modules/typing/context";

describe("App smoke", () => {
  it("renders FizzType logo and typing screen", async () => {
    render(
      <ThemeProvider>
        <TypingProvider>
          <MemoryRouter initialEntries={["/"]}>
            <App />
          </MemoryRouter>
        </TypingProvider>
      </ThemeProvider>,
    );

    expect(await screen.findByText("zztype")).toBeInTheDocument();
    expect(await screen.findByText("english")).toBeInTheDocument();
  });
});
