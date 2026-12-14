export interface FontOption {
  id: string;
  label: string;
  googleQuery?: string;
  cssFamily: string;
}

export const FONT_OPTIONS: FontOption[] = [
  {
    id: "Roboto Mono",
    label: "Roboto Mono",
    googleQuery: "Roboto+Mono:wght@400;500;700",
    cssFamily: '"Roboto Mono", ui-monospace, SFMono-Regular, Menlo, monospace',
  },
  {
    id: "JetBrains Mono",
    label: "JetBrains Mono",
    googleQuery: "JetBrains+Mono:wght@400;500;700",
    cssFamily: '"JetBrains Mono", ui-monospace, SFMono-Regular, Menlo, monospace',
  },
  {
    id: "Fira Code",
    label: "Fira Code",
    googleQuery: "Fira+Code:wght@400;500;700",
    cssFamily: '"Fira Code", ui-monospace, SFMono-Regular, Menlo, monospace',
  },
  {
    id: "Source Code Pro",
    label: "Source Code Pro",
    googleQuery: "Source+Code+Pro:wght@400;500;700",
    cssFamily: '"Source Code Pro", ui-monospace, SFMono-Regular, Menlo, monospace',
  },
  {
    id: "IBM Plex Mono",
    label: "IBM Plex Mono",
    googleQuery: "IBM+Plex+Mono:wght@400;500;700",
    cssFamily: '"IBM Plex Mono", ui-monospace, SFMono-Regular, Menlo, monospace',
  },
  {
    id: "Space Mono",
    label: "Space Mono",
    googleQuery: "Space+Mono:wght@400;700",
    cssFamily: '"Space Mono", ui-monospace, SFMono-Regular, Menlo, monospace',
  },
  {
    id: "Ubuntu Mono",
    label: "Ubuntu Mono",
    googleQuery: "Ubuntu+Mono:wght@400;700",
    cssFamily: '"Ubuntu Mono", ui-monospace, SFMono-Regular, Menlo, monospace',
  },
  {
    id: "Lexend Deca",
    label: "Lexend Deca",
    googleQuery: "Lexend+Deca:wght@400;500;700",
    cssFamily: '"Lexend Deca", ui-sans-serif, system-ui, sans-serif',
  },
  {
    id: "Nunito",
    label: "Nunito",
    googleQuery: "Nunito:wght@400;600;700",
    cssFamily: '"Nunito", ui-sans-serif, system-ui, sans-serif',
  },
  {
    id: "Inter",
    label: "Inter",
    googleQuery: "Inter:wght@400;500;700",
    cssFamily: '"Inter", ui-sans-serif, system-ui, sans-serif',
  },
  {
    id: "System Monospace",
    label: "System Monospace",
    cssFamily: "ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace",
  },
];

export function resolveFontOption(fontId: string): FontOption {
  const exact = FONT_OPTIONS.find(
    (f) => f.id.toLowerCase() === fontId.trim().toLowerCase(),
  );
  if (exact) return exact;
  const sanitized = fontId.replace(/["'<>\\;]/g, "").trim();
  if (!sanitized) return FONT_OPTIONS[0]!;
  return {
    id: sanitized,
    label: sanitized,
    cssFamily: `"${sanitized}", ui-monospace, SFMono-Regular, Menlo, monospace`,
  };
}

export function applyFontFamily(fontId: string): FontOption {
  const option = resolveFontOption(fontId);

  if (typeof document !== "undefined") {
    document.documentElement.style.setProperty("--font-typing", option.cssFamily);

    if (option.googleQuery && option.id !== "Roboto Mono") {
      const selector = `link[data-fizztype-font="${option.id}"]`;
      if (!document.head.querySelector(selector)) {
        const link = document.createElement("link");
        link.rel = "stylesheet";
        link.dataset.fizztypeFont = option.id;
        link.href = `https://fonts.googleapis.com/css2?family=${option.googleQuery}&display=swap`;
        document.head.appendChild(link);
      }
    }
  }

  return option;
}
