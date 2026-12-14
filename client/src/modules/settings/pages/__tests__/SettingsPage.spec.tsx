import { beforeEach, describe, expect, it } from "vitest";
import { fireEvent, render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router-dom";
import { DEFAULT_CONFIG } from "@fizztype/shared";
import { ConfigProvider, ThemeProvider } from "../../../../shared/context";
import SettingsPage from "../SettingsPage";

function renderSettingsPage() {
  return render(
    <ConfigProvider>
      <ThemeProvider>
        <MemoryRouter initialEntries={["/settings"]}>
          <SettingsPage />
        </MemoryRouter>
      </ThemeProvider>
    </ConfigProvider>,
  );
}

describe("SettingsPage (P6-T06)", () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it("renders all 8 groups, filters via search, and shows empty state for 'xyzzy'", async () => {
    const user = userEvent.setup();
    renderSettingsPage();

    for (const group of [
      "behavior",
      "input",
      "sound",
      "caret",
      "appearance",
      "theme",
      "hide elements",
      "danger zone",
    ]) {
      expect(screen.getByRole("heading", { name: group })).toBeInTheDocument();
    }

    const search = screen.getByLabelText("Search settings");
    await user.type(search, "blind mode");
    expect(document.querySelector('[data-setting-key="blindMode"]')).not.toBeNull();
    expect(document.querySelector('[data-setting-key="fontSize"]')).toBeNull();

    await user.clear(search);
    await user.type(search, "xyzzy");
    expect(screen.getByText("no settings found")).toBeInTheDocument();
  });

  it("toggles blindMode and validates importConfig errors vs valid JSON and reset confirmation", () => {
    renderSettingsPage();

    const blindRow = document.querySelector('[data-setting-key="blindMode"]') as HTMLElement;
    expect(blindRow).not.toBeNull();
    fireEvent.click(within(blindRow).getByRole("button", { name: "on" }));
    expect(JSON.parse(localStorage.getItem("fizztype_config") ?? "{}").blindMode).toBe(true);

    // Import invalid JSON
    const dangerSection = document.getElementById("section-danger_zone") as HTMLElement;
    fireEvent.click(within(dangerSection).getByRole("button", { name: "import settings" }));
    const importDialog = screen.getByRole("dialog", { name: "Import settings JSON" });
    const input = within(importDialog).getByLabelText("Settings JSON input");
    fireEvent.change(input, { target: { value: '{"fontSize": -5}' } });
    fireEvent.click(within(importDialog).getByRole("button", { name: "Import" }));
    expect(within(importDialog).getByRole("alert")).toHaveTextContent(/fontSize/i);

    // Import valid JSON
    fireEvent.change(input, { target: { value: '{"fontSize": 2.25}' } });
    fireEvent.click(within(importDialog).getByRole("button", { name: "Import" }));
    expect(JSON.parse(localStorage.getItem("fizztype_config") ?? "{}").fontSize).toBe(2.25);

    // Reset settings via confirmation modal
    fireEvent.click(within(dangerSection).getByRole("button", { name: "reset settings" }));
    const resetDialog = screen.getByRole("dialog", { name: "Reset settings" });
    fireEvent.click(within(resetDialog).getByRole("button", { name: "Confirm reset" }));
    const afterReset = JSON.parse(localStorage.getItem("fizztype_config") ?? "{}");
    expect(afterReset.fontSize).toBe(DEFAULT_CONFIG.fontSize);
    expect(afterReset.blindMode).toBe(DEFAULT_CONFIG.blindMode);
  });
});
