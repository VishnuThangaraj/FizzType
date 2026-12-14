import { beforeEach, describe, expect, it, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { ConfigProvider, useConfig } from "../../context/ConfigProvider";
import { ThemeProvider } from "../../context/ThemeProvider";
import { useTheme } from "../../context/theme.context";
import {
  PRESET_THEMES,
  decodeCustomTheme,
  encodeCustomTheme,
  resolveThemeId,
} from "../themes";

const HEX_RE = /^#[0-9a-fA-F]{6}$/;

const ThemeHarness = () => {
  const { config, updateConfig } = useConfig();
  const { themeId, themeName, favThemes, toggleFavoriteTheme } = useTheme();
  return (
    <div>
      <div data-testid="theme-state">
        id={themeId};name={themeName};custom={String(config.customTheme)};favs=
        {favThemes.join(",")}
      </div>
      <button
        type="button"
        onClick={() => updateConfig({ autoSwitchTheme: true, themeLight: "serika", themeDark: "dracula" })}
      >
        enable-auto
      </button>
      <button type="button" onClick={() => toggleFavoriteTheme("dracula")}>
        fav-dracula
      </button>
      <button
        type="button"
        onClick={() =>
          updateConfig({
            customTheme: true,
            customThemeColors: [
              "#101010",
              "#ff00aa",
              "#ff00aa",
              "#777777",
              "#202020",
              "#f0f0f0",
              "#ff3333",
              "#881111",
              "#ff5555",
              "#881111",
            ],
          })
        }
      >
        enable-custom
      </button>
    </div>
  );
};

describe("Theme system (P6-T02)", () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it("validates all 32 preset themes have matching IDs, valid hexes, and non-identical fg/bg contrast", () => {
    const entries = Object.entries(PRESET_THEMES);
    expect(entries.length).toBe(32);
    expect(PRESET_THEMES.default).toBeUndefined();
    expect(resolveThemeId("default")).toBe("serika_dark");

    for (const [key, def] of entries) {
      expect(def.id).toBe(key);
      const colors = Object.values(def.palette);
      expect(colors).toHaveLength(10);
      for (const hex of colors) {
        expect(hex).toMatch(HEX_RE);
      }
      expect(def.palette.bg.toLowerCase()).not.toBe(def.palette.text.toLowerCase());
      expect(def.palette.bg.toLowerCase()).not.toBe(def.palette.main.toLowerCase());
      expect(def.palette.bg.toLowerCase()).not.toBe(def.palette.sub.toLowerCase());
    }
  });

  it("round-trips customTheme encoding/decoding and rejects corrupt strings", () => {
    const sample: [
      string,
      string,
      string,
      string,
      string,
      string,
      string,
      string,
      string,
      string,
    ] = [
      "#111111",
      "#222222",
      "#333333",
      "#444444",
      "#555555",
      "#666666",
      "#777777",
      "#888888",
      "#999999",
      "#aaaaaa",
    ];
    const encoded = encodeCustomTheme(sample);
    const decoded = decodeCustomTheme(encoded);
    expect(decoded.ok).toBe(true);
    if (decoded.ok) {
      expect(decoded.colors).toEqual(sample);
    }
    expect(decodeCustomTheme("invalid!!!").ok).toBe(false);
  });

  it("supports autoSwitchTheme, favorite themes, and customTheme CSS variables", async () => {
    const user = userEvent.setup();
    const originalMatchMedia = window.matchMedia;
    window.matchMedia = vi.fn().mockImplementation(() => ({
      matches: false,
      media: "(prefers-color-scheme: dark)",
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
    }));

    try {
      render(
        <ConfigProvider>
          <ThemeProvider>
            <ThemeHarness />
          </ThemeProvider>
        </ConfigProvider>,
      );

      await user.click(screen.getByRole("button", { name: "enable-auto" }));
      expect(screen.getByTestId("theme-state")).toHaveTextContent("id=serika");

      await user.click(screen.getByRole("button", { name: "fav-dracula" }));
      expect(screen.getByTestId("theme-state")).toHaveTextContent("favs=dracula");

      await user.click(screen.getByRole("button", { name: "enable-custom" }));
      expect(document.documentElement.style.getPropertyValue("--bg-color")).toBe(
        "#101010",
      );
      expect(document.documentElement.style.getPropertyValue("--main-color")).toBe(
        "#ff00aa",
      );
    } finally {
      window.matchMedia = originalMatchMedia;
    }
  });
});
