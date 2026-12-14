import { useState, type FormEvent } from "react";
import type { CustomTextSettings } from "@fizztype/shared";
import { ModalShell } from "./ModalShell";

const SAVED_CUSTOM_TEXTS_KEY = "fizztype_saved_custom_texts_v1";

interface SavedCustomTextEntry {
  name: string;
  settings: CustomTextSettings;
}

function loadSavedTexts(): SavedCustomTextEntry[] {
  try {
    const raw = localStorage.getItem(SAVED_CUSTOM_TEXTS_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as SavedCustomTextEntry[];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function persistSavedTexts(entries: SavedCustomTextEntry[]): void {
  try {
    localStorage.setItem(SAVED_CUSTOM_TEXTS_KEY, JSON.stringify(entries));
  } catch {
    // ignore storage quota errors
  }
}

interface CustomTextModalProps {
  open: boolean;
  initialSettings: CustomTextSettings;
  onClose: () => void;
  onApply: (settings: CustomTextSettings) => void;
}

export const CustomTextModal = ({
  open,
  initialSettings,
  onClose,
  onApply,
}: CustomTextModalProps) => {
  return (
    <ModalShell
      open={open}
      onClose={onClose}
      title="Custom text"
      maxWidthClass="max-w-2xl"
    >
      {open && (
        <CustomTextModalBody
          initialSettings={initialSettings}
          onClose={onClose}
          onApply={onApply}
        />
      )}
    </ModalShell>
  );
};

function splitCustomTextWords(raw: string, pipeDelimiter: boolean): string[] {
  const delimiter = pipeDelimiter ? /\|+/ : /\s+/;
  return raw
    .trim()
    .split(delimiter)
    .map((w) => w.trim())
    .filter(Boolean);
}

const CustomTextModalBody = ({
  initialSettings,
  onClose,
  onApply,
}: {
  initialSettings: CustomTextSettings;
  onClose: () => void;
  onApply: (settings: CustomTextSettings) => void;
}) => {
  const [pipeDelimiter, setPipeDelimiter] = useState(initialSettings.pipeDelimiter);
  const [rawText, setRawText] = useState(
    initialSettings.text.join(initialSettings.pipeDelimiter ? "|" : " "),
  );
  const [mode, setMode] = useState<CustomTextSettings["mode"]>(initialSettings.mode);
  const [limitMode, setLimitMode] = useState<CustomTextSettings["limit"]["mode"]>(
    initialSettings.limit.mode,
  );
  const [limitValue, setLimitValue] = useState(String(initialSettings.limit.value));
  const [saveName, setSaveName] = useState("");
  const [savedEntries, setSavedEntries] = useState<SavedCustomTextEntry[]>(loadSavedTexts);
  const [error, setError] = useState<string | null>(null);

  const buildSettings = (): CustomTextSettings | null => {
    const words = splitCustomTextWords(rawText, pipeDelimiter);
    if (words.length === 0) {
      setError("Custom text cannot be empty.");
      return null;
    }

    const parsedLimit = Number.parseInt(limitValue || "0", 10);
    if (limitMode !== "none" && (!Number.isFinite(parsedLimit) || parsedLimit <= 0)) {
      setError("Limit value must be a positive number.");
      return null;
    }

    return {
      text: words,
      mode,
      limit: {
        mode: limitMode,
        value: limitMode === "none" ? 0 : parsedLimit,
      },
      pipeDelimiter,
    };
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const settings = buildSettings();
    if (!settings) return;
    onApply(settings);
    onClose();
  };

  const handleSavePreset = () => {
    const trimmedName = saveName.trim();
    if (!trimmedName) {
      setError("Enter a name to save this custom text.");
      return;
    }
    const settings = buildSettings();
    if (!settings) return;
    const updated = [
      ...savedEntries.filter((entry) => entry.name !== trimmedName),
      { name: trimmedName, settings },
    ];
    setSavedEntries(updated);
    persistSavedTexts(updated);
    setSaveName("");
    setError(null);
  };

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-4">
      <div className="flex flex-wrap gap-2 items-center justify-between text-xs">
        <div className="flex flex-wrap gap-2">
          {(["simple", "repeat", "shuffle", "random"] as const).map((m) => (
            <button
              key={m}
              type="button"
              onClick={() => setMode(m)}
              className="px-3 py-1 rounded-md cursor-pointer capitalize"
              style={{
                backgroundColor:
                  mode === m ? "var(--main-color, #e2b714)" : "var(--sub-alt-color, #2c2e31)",
                color: mode === m ? "var(--bg-color, #323437)" : "var(--text-color, #d1d0c5)",
              }}
            >
              {m}
            </button>
          ))}
        </div>

        <label className="flex items-center gap-2 cursor-pointer">
          <input
            type="checkbox"
            checked={pipeDelimiter}
            onChange={(e) => setPipeDelimiter(e.target.checked)}
          />
          <span>Pipe delimiter (|)</span>
        </label>
      </div>

      <textarea
        rows={6}
        autoFocus
        value={rawText}
        onChange={(e) => {
          setRawText(e.target.value);
          setError(null);
        }}
        placeholder={pipeDelimiter ? "word1|word2|word3" : "Enter custom text..."}
        aria-label="Custom text content"
        className="w-full rounded-lg p-3 text-sm font-mono outline-none border"
        style={{
          backgroundColor: "var(--sub-alt-color, #2c2e31)",
          borderColor: error ? "var(--error-color, #ca4754)" : "transparent",
          color: "var(--text-color, #d1d0c5)",
        }}
      />

      <div className="flex flex-wrap items-center gap-3 text-xs">
        <span style={{ color: "var(--sub-color, #646669)" }}>Limit:</span>
        {(["none", "word", "time", "section"] as const).map((lm) => (
          <button
            key={lm}
            type="button"
            onClick={() => setLimitMode(lm)}
            className="px-2.5 py-1 rounded cursor-pointer"
            style={{
              backgroundColor:
                limitMode === lm
                  ? "var(--main-color, #e2b714)"
                  : "var(--sub-alt-color, #2c2e31)",
              color:
                limitMode === lm
                  ? "var(--bg-color, #323437)"
                  : "var(--text-color, #d1d0c5)",
            }}
          >
            {lm}
          </button>
        ))}
        {limitMode !== "none" && (
          <input
            type="number"
            min={1}
            value={limitValue}
            onChange={(e) => {
              setLimitValue(e.target.value);
              setError(null);
            }}
            aria-label="Custom text limit value"
            className="w-24 rounded px-2 py-1 text-xs outline-none"
            style={{
              backgroundColor: "var(--sub-alt-color, #2c2e31)",
              color: "var(--text-color, #d1d0c5)",
            }}
          />
        )}
      </div>

      <div className="flex flex-wrap items-center gap-2 text-xs">
        <input
          type="text"
          value={saveName}
          onChange={(e) => setSaveName(e.target.value)}
          placeholder="Preset name..."
          aria-label="Custom text preset name"
          className="rounded px-2.5 py-1.5 text-xs outline-none flex-1 min-w-[140px]"
          style={{
            backgroundColor: "var(--sub-alt-color, #2c2e31)",
            color: "var(--text-color, #d1d0c5)",
          }}
        />
        <button
          type="button"
          onClick={handleSavePreset}
          className="px-3 py-1.5 rounded cursor-pointer"
          style={{
            backgroundColor: "var(--sub-alt-color, #2c2e31)",
            color: "var(--text-color, #d1d0c5)",
          }}
        >
          Save preset
        </button>
      </div>

      {savedEntries.length > 0 && (
        <div className="flex flex-wrap gap-2">
          {savedEntries.map((entry) => (
            <div
              key={entry.name}
              className="flex items-center gap-1.5 rounded px-2.5 py-1 text-xs"
              style={{ backgroundColor: "var(--sub-alt-color, #2c2e31)" }}
            >
              <button
                type="button"
                onClick={() => {
                  setPipeDelimiter(entry.settings.pipeDelimiter);
                  setRawText(
                    entry.settings.text.join(entry.settings.pipeDelimiter ? "|" : " "),
                  );
                  setMode(entry.settings.mode);
                  setLimitMode(entry.settings.limit.mode);
                  setLimitValue(String(entry.settings.limit.value));
                  setError(null);
                }}
                className="cursor-pointer hover:underline"
              >
                {entry.name}
              </button>
              <button
                type="button"
                aria-label={`Delete preset ${entry.name}`}
                onClick={() => {
                  const next = savedEntries.filter((e) => e.name !== entry.name);
                  setSavedEntries(next);
                  persistSavedTexts(next);
                }}
                style={{ color: "var(--sub-color, #646669)" }}
                className="cursor-pointer"
              >
                ×
              </button>
            </div>
          ))}
        </div>
      )}

      {error && (
        <p role="alert" className="text-xs" style={{ color: "var(--error-color, #ca4754)" }}>
          {error}
        </p>
      )}

      <div className="flex justify-end gap-2 mt-1">
        <button
          type="button"
          onClick={onClose}
          className="px-4 py-2 rounded-lg text-sm cursor-pointer"
          style={{
            backgroundColor: "var(--sub-alt-color, #2c2e31)",
            color: "var(--sub-color, #646669)",
          }}
        >
          Cancel
        </button>
        <button
          type="submit"
          className="px-4 py-2 rounded-lg text-sm font-medium cursor-pointer"
          style={{
            backgroundColor: "var(--main-color, #e2b714)",
            color: "var(--bg-color, #323437)",
          }}
        >
          Apply
        </button>
      </div>
    </form>
  );
};
