import React, {
  useCallback,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import type { Theme, ThemeContextType } from "./theme.types";
import {
  defaultTheme,
  paletteToTheme,
  pickRandomThemeId,
  resolveThemeId,
  themes,
  tupleToThemePalette,
} from "../themes/themes";
import { applyFontFamily } from "../themes/fonts";
import { ConfigProvider, useConfig } from "./ConfigProvider";
import { ThemeContext } from "./theme.context";

const THEME_STORAGE_KEY = "fizztype_theme";

export interface ThemeProviderProps {
  children: ReactNode;
  initialThemeId?: string;
}

export const ThemeProvider: React.FC<ThemeProviderProps> = ({
  children,
  initialThemeId,
}) => (
  <ConfigProvider>
    <ThemeProviderInner initialThemeId={initialThemeId}>
      {children}
    </ThemeProviderInner>
  </ConfigProvider>
);

const ThemeProviderInner: React.FC<ThemeProviderProps> = ({
  children,
  initialThemeId,
}) => {
  const { config, updateConfig } = useConfig();

  const [fallbackThemeId, setFallbackThemeId] = useState<string>(() => {
    if (initialThemeId) {
      return resolveThemeId(initialThemeId);
    }
    const saved =
      typeof localStorage !== "undefined"
        ? localStorage.getItem(THEME_STORAGE_KEY)
        : null;
    if (saved) {
      return resolveThemeId(saved);
    }
    return resolveThemeId(config.theme);
  });

  const [previewThemeId, setPreviewThemeId] = useState<string | null>(null);
  const [systemPrefersDark, setSystemPrefersDark] = useState<boolean>(() => {
    if (typeof window === "undefined" || !window.matchMedia) return true;
    return window.matchMedia("(prefers-color-scheme: dark)").matches;
  });

  useEffect(() => {
    if (typeof window === "undefined" || !window.matchMedia) return;
    const mq = window.matchMedia("(prefers-color-scheme: dark)");
    const handler = (e: MediaQueryListEvent) => {
      setSystemPrefersDark(e.matches);
    };
    if (typeof mq.addEventListener === "function") {
      mq.addEventListener("change", handler);
      return () => mq.removeEventListener("change", handler);
    }
    return undefined;
  }, []);

  const configuredThemeId = config.autoSwitchTheme
    ? resolveThemeId(systemPrefersDark ? config.themeDark : config.themeLight)
    : resolveThemeId(initialThemeId ?? config.theme ?? fallbackThemeId);

  const activeThemeId = previewThemeId ?? configuredThemeId;

  const isCustomThemeActive = config.customTheme && previewThemeId === null;

  const currentTheme = useMemo<Theme>(() => {
    if (isCustomThemeActive) {
      const palette = tupleToThemePalette(config.customThemeColors);
      return paletteToTheme("custom", "custom", palette);
    }
    return themes[activeThemeId] ?? defaultTheme;
  }, [isCustomThemeActive, config.customThemeColors, activeThemeId]);

  const previewTheme = useCallback((themeOrId: string | Theme | null) => {
    if (!themeOrId) {
      setPreviewThemeId(null);
      return;
    }
    const rawId = typeof themeOrId === "string" ? themeOrId : themeOrId.id;
    const id = resolveThemeId(rawId);
    if (themes[id]) {
      setPreviewThemeId(id);
    }
  }, []);

  const setTheme = useCallback(
    (themeOrId: string | Theme) => {
      const rawId = typeof themeOrId === "string" ? themeOrId : themeOrId?.id;
      if (!rawId) return;
      const id = resolveThemeId(rawId);
      setPreviewThemeId(null);
      setFallbackThemeId(id);
      if (typeof localStorage !== "undefined") {
        localStorage.setItem(THEME_STORAGE_KEY, id);
      }
      updateConfig({ theme: id, customTheme: false });
    },
    [updateConfig],
  );

  const setThemeId = useCallback(
    (id: string) => {
      setTheme(id);
    },
    [setTheme],
  );

  const toggleFavoriteTheme = useCallback(
    (rawId: string) => {
      const id = resolveThemeId(rawId);
      const exists = config.favThemes.includes(id);
      const next = exists
        ? config.favThemes.filter((t) => t !== id)
        : [...config.favThemes, id];
      updateConfig({ favThemes: next });
    },
    [config.favThemes, updateConfig],
  );

  const applyRandomTheme = useCallback(() => {
    if (config.randomTheme === "off") return;
    if (config.randomTheme === "custom") {
      const randomHex = () =>
        `#${Math.floor(Math.random() * 0xffffff)
          .toString(16)
          .padStart(6, "0")}`;
      updateConfig({
        customTheme: true,
        customThemeColors: [
          "#1f2229",
          randomHex(),
          "#ffffff",
          "#6b7280",
          "#16181d",
          "#e5e7eb",
          "#ef4444",
          "#991b1b",
          "#f87171",
          "#991b1b",
        ],
      });
      return;
    }
    const picked = pickRandomThemeId(
      config.randomTheme,
      configuredThemeId,
      config.favThemes,
    );
    setTheme(picked);
  }, [config.randomTheme, config.favThemes, configuredThemeId, setTheme, updateConfig]);

  useEffect(() => {
    const root = document.documentElement;
    const p = currentTheme.palette;
    const effectiveSub = config.flipTestColors ? p.text : p.sub;
    const effectiveText = config.flipTestColors ? p.sub : p.text;

    root.style.setProperty("--bg-color", p.bg);
    root.style.setProperty("--main-color", p.main);
    root.style.setProperty("--caret-color", p.caret);
    root.style.setProperty("--sub-color", effectiveSub);
    root.style.setProperty("--sub-alt-color", p.subAlt);
    root.style.setProperty("--text-color", effectiveText);
    root.style.setProperty("--error-color", p.error);
    root.style.setProperty("--error-extra-color", p.errorExtra);
    root.style.setProperty("--colorful-error-color", p.colorfulError);
    root.style.setProperty("--colorful-error-extra-color", p.colorfulErrorExtra);

    // Backward-compatible aliases for legacy inline styles
    root.style.setProperty("--primary-color", effectiveSub);
    root.style.setProperty("--secondary-color", p.subAlt);
    root.style.setProperty("--tertiary-color", effectiveText);
    root.style.setProperty("--accent-color", p.main);
    root.style.setProperty("--invalid-color", p.error);
  }, [currentTheme, config.flipTestColors]);

  useEffect(() => {
    applyFontFamily(config.fontFamily);
  }, [config.fontFamily]);

  const sortedAvailableThemes = useMemo(() => {
    return Object.values(themes).sort((a, b) => a.name.localeCompare(b.name));
  }, []);

  const contextValue = useMemo<ThemeContextType>(
    () => ({
      theme: currentTheme,
      themeId: activeThemeId,
      themeName: currentTheme.name,
      background: currentTheme.background,
      primary: config.flipTestColors ? currentTheme.tertiary : currentTheme.primary,
      secondary: currentTheme.secondary,
      tertiary: config.flipTestColors ? currentTheme.primary : currentTheme.tertiary,
      accent: currentTheme.accent,
      invalid: currentTheme.invalid,
      palette: currentTheme.palette,
      availableThemes: sortedAvailableThemes,
      themes,
      favThemes: config.favThemes,
      isCustomThemeActive,
      setTheme,
      setThemeId,
      previewTheme,
      toggleFavoriteTheme,
      applyRandomTheme,
    }),
    [
      currentTheme,
      activeThemeId,
      config.flipTestColors,
      config.favThemes,
      sortedAvailableThemes,
      isCustomThemeActive,
      setTheme,
      setThemeId,
      previewTheme,
      toggleFavoriteTheme,
      applyRandomTheme,
    ],
  );

  return (
    <ThemeContext.Provider value={contextValue}>
      {children}
    </ThemeContext.Provider>
  );
};
