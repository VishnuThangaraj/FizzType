import { beforeEach, describe, expect, it } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import { ThemeProvider, CommandLineProvider, useTheme } from "../../../../context";
import { TypingProvider } from "../../../../../modules/typing/context";
import useTyping from "../../../../../modules/typing/hooks/use-typing";
import { CommandLineModal } from "../CommandLineModal";

const Probe = () => {
  const { config } = useTyping();
  const { themeId } = useTheme();
  return (
    <div data-testid="probe">
      mode={config.mode};time={config.time};theme={themeId}
    </div>
  );
};

function renderHarness() {
  return render(
    <ThemeProvider>
      <TypingProvider>
        <MemoryRouter initialEntries={["/"]}>
          <CommandLineProvider>
            <Routes>
              <Route path="/" element={<Probe />} />
              <Route path="/settings" element={<div>Settings Page</div>} />
            </Routes>
            <CommandLineModal />
          </CommandLineProvider>
        </MemoryRouter>
      </TypingProvider>
    </ThemeProvider>,
  );
}

describe("CommandLineModal (P5-T06)", () => {
  beforeEach(() => {
    localStorage.clear();
  });
  it("opens via Escape, searches 'time 60', and applies time=60 on Enter", async () => {
    const user = userEvent.setup();
    renderHarness();

    fireEvent.keyDown(window, { key: "Escape" });
    const search = await screen.findByLabelText("Command line search");

    await user.type(search, "time 60");
    await user.keyboard("{Enter}");

    expect(screen.getByTestId("probe")).toHaveTextContent("time=60");
    expect(screen.queryByRole("dialog", { name: "Command line" })).not.toBeInTheDocument();
  });

  it("opens via Ctrl+Shift+P, previews and applies dracula theme", async () => {
    const user = userEvent.setup();
    renderHarness();

    fireEvent.keyDown(window, { key: "P", ctrlKey: true, shiftKey: true });
    const search = await screen.findByLabelText("Command line search");

    await user.type(search, "theme dracula");
    await user.keyboard("{Enter}");

    expect(screen.getByTestId("probe")).toHaveTextContent("theme=dracula");
  });

  it("navigates to /settings via command line", async () => {
    const user = userEvent.setup();
    renderHarness();

    fireEvent.keyDown(window, { key: "Escape" });
    const search = await screen.findByLabelText("Command line search");

    await user.type(search, "Go to Settings");
    await user.keyboard("{Enter}");

    expect(await screen.findByText("Settings Page")).toBeInTheDocument();
  });

  it("does not open on Escape when another modal is already open", () => {
    render(
      <ThemeProvider>
        <TypingProvider>
          <MemoryRouter initialEntries={["/"]}>
            <CommandLineProvider>
              <div data-modal-open="true">Existing modal</div>
              <CommandLineModal />
            </CommandLineProvider>
          </MemoryRouter>
        </TypingProvider>
      </ThemeProvider>,
    );

    fireEvent.keyDown(window, { key: "Escape" });
    expect(screen.queryByRole("dialog", { name: "Command line" })).not.toBeInTheDocument();
  });
});
