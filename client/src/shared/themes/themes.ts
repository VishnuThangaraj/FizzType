import type { Theme, ThemePalette } from "../context/theme.types";

export interface PresetThemeDefinition {
  id: string;
  name: string;
  isLight: boolean;
  palette: ThemePalette;
}

const LEGACY_THEME_ID_MAP: Record<string, string> = {
  default: "serika_dark",
  serikaDark: "serika_dark",
  "80sAfterDark": "80s_after_dark",
  blueDolphin: "blue_dolphin",
  blueberryDark: "blueberry_dark",
  catppuccinMocha: "catppuccin",
  oneDark: "one_dark",
  sewingTin: "sewing_tin",
  tokyoNight: "tokyo_night",
  solarizedDark: "solarized_dark",
  gruvboxDark: "gruvbox_dark",
  minimalLight: "minimal_light",
};

export const PRESET_THEMES: Record<string, PresetThemeDefinition> = {
  serika_dark: {
    id: "serika_dark",
    name: "serika dark",
    isLight: false,
    palette: {
      bg: "#323437",
      main: "#e2b714",
      caret: "#e2b714",
      sub: "#646669",
      subAlt: "#2c2e31",
      text: "#d1d0c5",
      error: "#ca4754",
      errorExtra: "#7e2a33",
      colorfulError: "#ca4754",
      colorfulErrorExtra: "#7e2a33",
    },
  },
  serika: {
    id: "serika",
    name: "serika",
    isLight: true,
    palette: {
      bg: "#e1e1e3",
      main: "#e2b714",
      caret: "#e2b714",
      sub: "#8a8d93",
      subAlt: "#d1d2d6",
      text: "#323437",
      error: "#da3333",
      errorExtra: "#791717",
      colorfulError: "#da3333",
      colorfulErrorExtra: "#791717",
    },
  },
  "8008": {
    id: "8008",
    name: "8008",
    isLight: false,
    palette: {
      bg: "#333a45",
      main: "#f44c7f",
      caret: "#f44c7f",
      sub: "#939eae",
      subAlt: "#2e343d",
      text: "#e9ecf0",
      error: "#da3333",
      errorExtra: "#791717",
      colorfulError: "#c5da33",
      colorfulErrorExtra: "#849224",
    },
  },
  "80s_after_dark": {
    id: "80s_after_dark",
    name: "80s after dark",
    isLight: false,
    palette: {
      bg: "#1b1d36",
      main: "#fca6d1",
      caret: "#99d6ea",
      sub: "#99d6ea",
      subAlt: "#16182d",
      text: "#e1e7ec",
      error: "#fffb85",
      errorExtra: "#b5b03e",
      colorfulError: "#fffb85",
      colorfulErrorExtra: "#b5b03e",
    },
  },
  "9009": {
    id: "9009",
    name: "9009",
    isLight: true,
    palette: {
      bg: "#eeebe2",
      main: "#080909",
      caret: "#080909",
      sub: "#99947f",
      subAlt: "#d3cfc1",
      text: "#080909",
      error: "#c87e74",
      errorExtra: "#a56961",
      colorfulError: "#c87e74",
      colorfulErrorExtra: "#a56961",
    },
  },
  aether: {
    id: "aether",
    name: "aether",
    isLight: false,
    palette: {
      bg: "#101820",
      main: "#eed7a1",
      caret: "#eed7a1",
      sub: "#cf6bdd",
      subAlt: "#17232f",
      text: "#f4ede0",
      error: "#ff5253",
      errorExtra: "#9b2226",
      colorfulError: "#ff5253",
      colorfulErrorExtra: "#9b2226",
    },
  },
  alduin: {
    id: "alduin",
    name: "alduin",
    isLight: false,
    palette: {
      bg: "#1c1c1c",
      main: "#dfd7af",
      caret: "#e3e3e3",
      sub: "#6e6e6e",
      subAlt: "#141414",
      text: "#f5f3ed",
      error: "#af5f5f",
      errorExtra: "#7a3e3e",
      colorfulError: "#af5f5f",
      colorfulErrorExtra: "#7a3e3e",
    },
  },
  alpine: {
    id: "alpine",
    name: "alpine",
    isLight: true,
    palette: {
      bg: "#f7f7f9",
      main: "#6c6874",
      caret: "#58555e",
      sub: "#9994a3",
      subAlt: "#e7e5ec",
      text: "#2b2734",
      error: "#d94f5c",
      errorExtra: "#8f2c35",
      colorfulError: "#d94f5c",
      colorfulErrorExtra: "#8f2c35",
    },
  },
  arch: {
    id: "arch",
    name: "arch",
    isLight: false,
    palette: {
      bg: "#0c0d11",
      main: "#7eb6c6",
      caret: "#7eb6c6",
      sub: "#454864",
      subAlt: "#171820",
      text: "#f6f5f5",
      error: "#ff4754",
      errorExtra: "#b02a37",
      colorfulError: "#ff4754",
      colorfulErrorExtra: "#b02a37",
    },
  },
  aurora: {
    id: "aurora",
    name: "aurora",
    isLight: false,
    palette: {
      bg: "#011926",
      main: "#00e980",
      caret: "#00e980",
      sub: "#3d7a85",
      subAlt: "#022538",
      text: "#f4ffff",
      error: "#b94da1",
      errorExtra: "#7c316c",
      colorfulError: "#b94da1",
      colorfulErrorExtra: "#7c316c",
    },
  },
  beach: {
    id: "beach",
    name: "beach",
    isLight: true,
    palette: {
      bg: "#ffeead",
      main: "#96ceb4",
      caret: "#ffcc5c",
      sub: "#d49a6a",
      subAlt: "#f7dc88",
      text: "#5b5650",
      error: "#ff6f69",
      errorExtra: "#b3443f",
      colorfulError: "#ff6f69",
      colorfulErrorExtra: "#b3443f",
    },
  },
  bento: {
    id: "bento",
    name: "bento",
    isLight: false,
    palette: {
      bg: "#2d394d",
      main: "#ff7a90",
      caret: "#ff7a90",
      sub: "#4a768f",
      subAlt: "#263041",
      text: "#fffaf8",
      error: "#ee2a3a",
      errorExtra: "#9b1c26",
      colorfulError: "#fc2032",
      colorfulErrorExtra: "#9b1c26",
    },
  },
  bingsu: {
    id: "bingsu",
    name: "bingsu",
    isLight: false,
    palette: {
      bg: "#83616e",
      main: "#f4d7dd",
      caret: "#f4d7dd",
      sub: "#48373d",
      subAlt: "#71525e",
      text: "#ebe6ea",
      error: "#ff7a90",
      errorExtra: "#a33f51",
      colorfulError: "#ff7a90",
      colorfulErrorExtra: "#a33f51",
    },
  },
  bliss: {
    id: "bliss",
    name: "bliss",
    isLight: false,
    palette: {
      bg: "#262727",
      main: "#f0d3c9",
      caret: "#f0d3c9",
      sub: "#665957",
      subAlt: "#343231",
      text: "#ffffff",
      error: "#bd4141",
      errorExtra: "#883434",
      colorfulError: "#bd4141",
      colorfulErrorExtra: "#883434",
    },
  },
  blue_dolphin: {
    id: "blue_dolphin",
    name: "blue dolphin",
    isLight: false,
    palette: {
      bg: "#003f5c",
      main: "#00e5ff",
      caret: "#00e5ff",
      sub: "#5899b8",
      subAlt: "#003147",
      text: "#e3f2f9",
      error: "#ff69b4",
      errorExtra: "#9f3469",
      colorfulError: "#ff69b4",
      colorfulErrorExtra: "#9f3469",
    },
  },
  blueberry_dark: {
    id: "blueberry_dark",
    name: "blueberry dark",
    isLight: false,
    palette: {
      bg: "#212b42",
      main: "#add7ff",
      caret: "#962f7e",
      sub: "#5c7da5",
      subAlt: "#1b2336",
      text: "#dfebf8",
      error: "#df4576",
      errorExtra: "#8c2446",
      colorfulError: "#df4576",
      colorfulErrorExtra: "#8c2446",
    },
  },
  botanical: {
    id: "botanical",
    name: "botanical",
    isLight: false,
    palette: {
      bg: "#7b9c98",
      main: "#eaf1f1",
      caret: "#ffffff",
      sub: "#495e5b",
      subAlt: "#6f8e8a",
      text: "#f3f7f7",
      error: "#f6c9b4",
      errorExtra: "#d1685b",
      colorfulError: "#f6c9b4",
      colorfulErrorExtra: "#d1685b",
    },
  },
  breeze: {
    id: "breeze",
    name: "breeze",
    isLight: true,
    palette: {
      bg: "#e8edf2",
      main: "#7890cd",
      caret: "#7890cd",
      sub: "#68748a",
      subAlt: "#d4dee8",
      text: "#2d3648",
      error: "#da3333",
      errorExtra: "#791717",
      colorfulError: "#da3333",
      colorfulErrorExtra: "#791717",
    },
  },
  bushido: {
    id: "bushido",
    name: "bushido",
    isLight: false,
    palette: {
      bg: "#242933",
      main: "#ec4c56",
      caret: "#ec4c56",
      sub: "#596172",
      subAlt: "#1c222d",
      text: "#f6f5f5",
      error: "#ec4c56",
      errorExtra: "#8f2c35",
      colorfulError: "#ec4c56",
      colorfulErrorExtra: "#8f2c35",
    },
  },
  cafe: {
    id: "cafe",
    name: "cafe",
    isLight: true,
    palette: {
      bg: "#ceb18d",
      main: "#14120f",
      caret: "#14120f",
      sub: "#6e5c45",
      subAlt: "#bda07d",
      text: "#14120f",
      error: "#c82829",
      errorExtra: "#791717",
      colorfulError: "#c82829",
      colorfulErrorExtra: "#791717",
    },
  },
  carbon: {
    id: "carbon",
    name: "carbon",
    isLight: false,
    palette: {
      bg: "#313131",
      main: "#f66e0d",
      caret: "#f66e0d",
      sub: "#616161",
      subAlt: "#2b2b2b",
      text: "#f5e6c8",
      error: "#e72d2d",
      errorExtra: "#8f1919",
      colorfulError: "#e72d2d",
      colorfulErrorExtra: "#8f1919",
    },
  },
  catppuccin: {
    id: "catppuccin",
    name: "catppuccin",
    isLight: false,
    palette: {
      bg: "#1e1e2e",
      main: "#cba6f7",
      caret: "#f2cdcd",
      sub: "#6c7086",
      subAlt: "#181825",
      text: "#cdd6f4",
      error: "#f38ba8",
      errorExtra: "#a34d64",
      colorfulError: "#f38ba8",
      colorfulErrorExtra: "#a34d64",
    },
  },
  dracula: {
    id: "dracula",
    name: "dracula",
    isLight: false,
    palette: {
      bg: "#282a36",
      main: "#bd93f9",
      caret: "#f8f8f2",
      sub: "#6272a4",
      subAlt: "#20222c",
      text: "#f8f8f2",
      error: "#ff5555",
      errorExtra: "#a33333",
      colorfulError: "#ff5555",
      colorfulErrorExtra: "#a33333",
    },
  },
  matrix: {
    id: "matrix",
    name: "matrix",
    isLight: false,
    palette: {
      bg: "#000000",
      main: "#15ff00",
      caret: "#15ff00",
      sub: "#006500",
      subAlt: "#031f00",
      text: "#c8ffd1",
      error: "#da3333",
      errorExtra: "#791717",
      colorfulError: "#da3333",
      colorfulErrorExtra: "#791717",
    },
  },
  monokai: {
    id: "monokai",
    name: "monokai",
    isLight: false,
    palette: {
      bg: "#272822",
      main: "#a6e22e",
      caret: "#66d9ef",
      sub: "#75715e",
      subAlt: "#1f201b",
      text: "#f8f8f2",
      error: "#f92672",
      errorExtra: "#9b1745",
      colorfulError: "#f92672",
      colorfulErrorExtra: "#9b1745",
    },
  },
  nord: {
    id: "nord",
    name: "nord",
    isLight: false,
    palette: {
      bg: "#2e3440",
      main: "#88c0d0",
      caret: "#eceff4",
      sub: "#616e88",
      subAlt: "#272c36",
      text: "#eceff4",
      error: "#bf616a",
      errorExtra: "#793e44",
      colorfulError: "#bf616a",
      colorfulErrorExtra: "#793e44",
    },
  },
  one_dark: {
    id: "one_dark",
    name: "one dark",
    isLight: false,
    palette: {
      bg: "#282c34",
      main: "#61afef",
      caret: "#61afef",
      sub: "#5c6370",
      subAlt: "#21252b",
      text: "#abb2bf",
      error: "#e06c75",
      errorExtra: "#8e3e44",
      colorfulError: "#e06c75",
      colorfulErrorExtra: "#8e3e44",
    },
  },
  sewing_tin: {
    id: "sewing_tin",
    name: "sewing tin",
    isLight: false,
    palette: {
      bg: "#241963",
      main: "#f2ce83",
      caret: "#fbdb8c",
      sub: "#5476f7",
      subAlt: "#2e207a",
      text: "#ffffff",
      error: "#c6915e",
      errorExtra: "#825c39",
      colorfulError: "#c6915e",
      colorfulErrorExtra: "#825c39",
    },
  },
  tokyo_night: {
    id: "tokyo_night",
    name: "tokyo night",
    isLight: false,
    palette: {
      bg: "#1a1b26",
      main: "#7aa2f7",
      caret: "#7aa2f7",
      sub: "#565f89",
      subAlt: "#24283b",
      text: "#c0caf5",
      error: "#f7768e",
      errorExtra: "#9b4657",
      colorfulError: "#f7768e",
      colorfulErrorExtra: "#9b4657",
    },
  },
  solarized_dark: {
    id: "solarized_dark",
    name: "solarized dark",
    isLight: false,
    palette: {
      bg: "#002b36",
      main: "#859900",
      caret: "#dc322f",
      sub: "#586e75",
      subAlt: "#073642",
      text: "#eee8d5",
      error: "#dc322f",
      errorExtra: "#871b19",
      colorfulError: "#d33682",
      colorfulErrorExtra: "#7c1f4b",
    },
  },
  gruvbox_dark: {
    id: "gruvbox_dark",
    name: "gruvbox dark",
    isLight: false,
    palette: {
      bg: "#282828",
      main: "#d79921",
      caret: "#fabd2f",
      sub: "#928374",
      subAlt: "#1d2021",
      text: "#ebdbb2",
      error: "#fb4934",
      errorExtra: "#9d2518",
      colorfulError: "#fb4934",
      colorfulErrorExtra: "#9d2518",
    },
  },
  minimal_light: {
    id: "minimal_light",
    name: "minimal light",
    isLight: true,
    palette: {
      bg: "#f5f5f5",
      main: "#0969da",
      caret: "#0969da",
      sub: "#6e7781",
      subAlt: "#eaeef2",
      text: "#1f2328",
      error: "#cf222e",
      errorExtra: "#82141c",
      colorfulError: "#cf222e",
      colorfulErrorExtra: "#82141c",
    },
  },
};

export function resolveThemeId(rawId: string): string {
  const mapped = LEGACY_THEME_ID_MAP[rawId] ?? rawId;
  if (PRESET_THEMES[mapped]) {
    return mapped;
  }
  return "serika_dark";
}

export function paletteToTheme(
  id: string,
  name: string,
  palette: ThemePalette,
): Theme {
  return {
    id,
    name,
    background: palette.bg,
    primary: palette.sub,
    secondary: palette.subAlt,
    tertiary: palette.text,
    accent: palette.main,
    invalid: palette.error,
    palette,
  };
}

export const themes: Record<string, Theme> = Object.fromEntries(
  Object.entries(PRESET_THEMES).map(([id, def]) => [
    id,
    paletteToTheme(id, def.name, def.palette),
  ]),
);

export const defaultTheme: Theme = themes.serika_dark!;

export function tupleToThemePalette(colors: readonly string[]): ThemePalette {
  const fallback = PRESET_THEMES.serika_dark!.palette;
  return {
    bg: colors[0] ?? fallback.bg,
    main: colors[1] ?? fallback.main,
    caret: colors[2] ?? fallback.caret,
    sub: colors[3] ?? fallback.sub,
    subAlt: colors[4] ?? fallback.subAlt,
    text: colors[5] ?? fallback.text,
    error: colors[6] ?? fallback.error,
    errorExtra: colors[7] ?? fallback.errorExtra,
    colorfulError: colors[8] ?? fallback.colorfulError,
    colorfulErrorExtra: colors[9] ?? fallback.colorfulErrorExtra,
  };
}

export function pickRandomThemeId(
  mode: "on" | "fav" | "light" | "dark",
  currentId: string,
  favThemes: string[],
): string {
  const all = Object.values(PRESET_THEMES);
  let pool = all;
  if (mode === "fav" && favThemes.length > 0) {
    const resolvedFavs = favThemes
      .map((id) => PRESET_THEMES[resolveThemeId(id)])
      .filter((t): t is PresetThemeDefinition => Boolean(t));
    if (resolvedFavs.length > 0) pool = resolvedFavs;
  } else if (mode === "light") {
    pool = all.filter((t) => t.isLight);
  } else if (mode === "dark") {
    pool = all.filter((t) => !t.isLight);
  }

  const candidates = pool.filter((t) => t.id !== currentId);
  const target = candidates.length > 0 ? candidates : pool;
  const pick = target[Math.floor(Math.random() * target.length)];
  return pick?.id ?? "serika_dark";
}

const HEX_COLOR_RE = /^#[0-9a-fA-F]{6}$/;

export function encodeCustomTheme(colors: readonly string[]): string {
  const json = JSON.stringify(colors);
  const bytes = new TextEncoder().encode(json);
  let binary = "";
  for (let i = 0; i < bytes.length; i++) {
    binary += String.fromCharCode(bytes[i]!);
  }
  return btoa(binary).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

export function decodeCustomTheme(
  encoded: string,
): { ok: true; colors: [string, string, string, string, string, string, string, string, string, string] } | { ok: false } {
  if (!encoded || encoded.length > 2048) return { ok: false };
  try {
    const normalized = encoded.replace(/-/g, "+").replace(/_/g, "/");
    const pad = (4 - (normalized.length % 4)) % 4;
    const padded = normalized + "=".repeat(pad);
    const binary = atob(padded);
    const bytes = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i++) {
      bytes[i] = binary.charCodeAt(i);
    }
    const decoded: unknown = JSON.parse(new TextDecoder().decode(bytes));
    if (
      !Array.isArray(decoded) ||
      decoded.length !== 10 ||
      !decoded.every((item) => typeof item === "string" && HEX_COLOR_RE.test(item))
    ) {
      return { ok: false };
    }
    return {
      ok: true,
      colors: decoded as [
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
      ],
    };
  } catch {
    return { ok: false };
  }
}
