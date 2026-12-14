export interface ThemePalette {
  bg: string;
  main: string;
  caret: string;
  sub: string;
  subAlt: string;
  text: string;
  error: string;
  errorExtra: string;
  colorfulError: string;
  colorfulErrorExtra: string;
}

export interface ThemeColors {
  background: string;
  primary: string;
  secondary: string;
  tertiary: string;
  accent: string;
  invalid: string;
}

export interface Theme {
  id: string;
  name: string;
  background: string;
  primary: string;
  secondary: string;
  tertiary: string;
  accent: string;
  invalid: string;
  palette: ThemePalette;
}

export interface ThemeContextType {
  theme: Theme;
  themeId: string;
  themeName: string;
  background: string;
  primary: string;
  secondary: string;
  tertiary: string;
  accent: string;
  invalid: string;
  palette: ThemePalette;
  availableThemes: Theme[];
  themes: Record<string, Theme>;
  favThemes: string[];
  isCustomThemeActive: boolean;
  setTheme: (themeOrId: string | Theme) => void;
  setThemeId: (id: string) => void;
  previewTheme: (themeOrId: string | Theme | null) => void;
  toggleFavoriteTheme: (themeId: string) => void;
  applyRandomTheme: () => void;
}
