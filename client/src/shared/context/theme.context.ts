import { createContext, useContext } from "react";
import type { ThemeContextType } from "./theme.types";
import { defaultTheme, themes } from "../themes/themes";

export const ThemeContext = createContext<ThemeContextType>({
  theme: defaultTheme,
  themeId: defaultTheme.id,
  themeName: defaultTheme.name,
  background: defaultTheme.background,
  primary: defaultTheme.primary,
  secondary: defaultTheme.secondary,
  tertiary: defaultTheme.tertiary,
  accent: defaultTheme.accent,
  invalid: defaultTheme.invalid,
  palette: defaultTheme.palette,
  availableThemes: Object.values(themes),
  themes,
  favThemes: [],
  isCustomThemeActive: false,
  setTheme: () => {},
  setThemeId: () => {},
  previewTheme: () => {},
  toggleFavoriteTheme: () => {},
  applyRandomTheme: () => {},
});

export const useTheme = (): ThemeContextType => {
  return useContext(ThemeContext);
};
