import { useState } from "react";
import type { Config } from "@fizztype/shared";
import { encodeCustomTheme } from "../../../shared/themes/themes";

const TOKEN_LABELS = [
  "bg",
  "main",
  "caret",
  "sub",
  "sub alt",
  "text",
  "error",
  "error extra",
  "colorful error",
  "colorful error extra",
] as const;

interface CustomThemeEditorProps {
  enabled: boolean;
  colors: Config["customThemeColors"];
  onToggle: (next: boolean) => void;
  onUpdateColors: (next: Config["customThemeColors"]) => void;
}

export const CustomThemeEditor = ({
  enabled,
  colors,
  onToggle,
  onUpdateColors,
}: CustomThemeEditorProps) => {
  const [copiedUrl, setCopiedUrl] = useState(false);

  const handleColorChange = (index: number, hex: string) => {
    if (!/^#[0-9a-fA-F]{6}$/.test(hex)) return;
    const copy = [...colors] as Config["customThemeColors"];
    copy[index] = hex;
    onUpdateColors(copy);
  };

  const handleShareTheme = () => {
    const encoded = encodeCustomTheme(colors);
    const origin =
      typeof window !== "undefined" ? window.location.origin : "https://fizztype.app";
    const url = `${origin}/?customTheme=${encoded}`;
    navigator.clipboard
      ?.writeText(url)
      .then(() => {
        setCopiedUrl(true);
        setTimeout(() => setCopiedUrl(false), 2000);
      })
      .catch(() => {});
  };

  return (
    <div
      className="rounded-xl p-4 flex flex-col gap-4 font-mono"
      style={{ backgroundColor: "var(--sub-alt-color)" }}
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h3 className="text-sm font-medium" style={{ color: "var(--text-color)" }}>
            custom theme colors
          </h3>
          <p className="text-xs" style={{ color: "var(--sub-color)" }}>
            Customize all 10 semantic theme tokens or share via ?customTheme=.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => onToggle(!enabled)}
            aria-pressed={enabled}
            className="px-3 py-1.5 rounded-lg text-xs cursor-pointer"
            style={{
              backgroundColor: enabled ? "var(--main-color)" : "var(--bg-color)",
              color: enabled ? "var(--bg-color)" : "var(--text-color)",
            }}
          >
            {enabled ? "custom theme: on" : "custom theme: off"}
          </button>

          <button
            type="button"
            onClick={handleShareTheme}
            className="px-3 py-1.5 rounded-lg text-xs cursor-pointer"
            style={{
              backgroundColor: "var(--bg-color)",
              color: "var(--text-color)",
            }}
          >
            {copiedUrl ? "copied url!" : "share custom theme"}
          </button>
        </div>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
        {TOKEN_LABELS.map((label, idx) => {
          const val = colors[idx] ?? "#000000";
          return (
            <label
              key={label}
              className="flex flex-col gap-1 text-xs p-2 rounded-lg"
              style={{ backgroundColor: "var(--bg-color)" }}
            >
              <span style={{ color: "var(--sub-color)" }}>{label}</span>
              <div className="flex items-center gap-2">
                <input
                  type="color"
                  aria-label={`Custom theme ${label}`}
                  value={val}
                  onChange={(e) => handleColorChange(idx, e.target.value)}
                  className="w-7 h-7 rounded border-0 cursor-pointer bg-transparent"
                />
                <span className="text-[11px]" style={{ color: "var(--text-color)" }}>
                  {val}
                </span>
              </div>
            </label>
          );
        })}
      </div>
    </div>
  );
};
