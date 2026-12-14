import { useState, type FormEvent } from "react";
import { ModalShell } from "./ModalShell";

interface CustomDurationModalProps {
  open: boolean;
  initialSeconds: number;
  onClose: () => void;
  onApply: (seconds: number) => void;
}

function parseDurationInput(raw: string): number | null {
  const trimmed = raw.trim().toLowerCase();
  if (!trimmed) return null;

  if (/^\d+$/.test(trimmed)) {
    const val = Number.parseInt(trimmed, 10);
    return Number.isSafeInteger(val) && val >= 0 ? val : null;
  }

  const tokenRegex = /(\d+)\s*([hms])/g;
  let total = 0;
  let consumed = "";
  for (const match of trimmed.matchAll(tokenRegex)) {
    const num = Number.parseInt(match[1] ?? "0", 10);
    const unit = match[2];
    if (!Number.isFinite(num) || num < 0) return null;
    if (unit === "h") total += num * 3600;
    else if (unit === "m") total += num * 60;
    else if (unit === "s") total += num;
    consumed += match[0];
  }

  const normalizedOriginal = trimmed.replace(/\s+/g, "");
  const normalizedConsumed = consumed.replace(/\s+/g, "");
  if (!normalizedConsumed || normalizedConsumed !== normalizedOriginal) {
    return null;
  }

  return total;
}

export const CustomDurationModal = ({
  open,
  initialSeconds,
  onClose,
  onApply,
}: CustomDurationModalProps) => {
  return (
    <ModalShell open={open} onClose={onClose} title="Custom test duration">
      {open && (
        <CustomDurationModalBody
          key={initialSeconds}
          initialSeconds={initialSeconds}
          onClose={onClose}
          onApply={onApply}
        />
      )}
    </ModalShell>
  );
};

const CustomDurationModalBody = ({
  initialSeconds,
  onClose,
  onApply,
}: {
  initialSeconds: number;
  onClose: () => void;
  onApply: (seconds: number) => void;
}) => {
  const [value, setValue] = useState(String(initialSeconds));
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const parsed = parseDurationInput(value);
    if (parsed === null || parsed < 0) {
      setError("Enter seconds (0 for infinite) or format like 1h 30m.");
      return;
    }
    if (parsed > 86400) {
      setError("Maximum custom duration is 86400 seconds (24h).");
      return;
    }
    onApply(parsed);
    onClose();
  };

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-3">
      <label className="text-xs" style={{ color: "var(--sub-color, #646669)" }}>
        Duration in seconds (e.g. 45, 2m, 1h 30m; 0 for infinite)
      </label>
      <input
        type="text"
        autoFocus
        value={value}
        onChange={(e) => {
          setValue(e.target.value);
          setError(null);
        }}
        placeholder="e.g. 45 or 1m 30s"
        aria-label="Custom duration value"
        className="w-full rounded-lg px-3 py-2 text-sm outline-none border"
        style={{
          backgroundColor: "var(--sub-alt-color, #2c2e31)",
          borderColor: error ? "var(--error-color, #ca4754)" : "transparent",
          color: "var(--text-color, #d1d0c5)",
        }}
      />
      {error && (
        <p role="alert" className="text-xs" style={{ color: "var(--error-color, #ca4754)" }}>
          {error}
        </p>
      )}
      <div className="flex justify-end gap-2 mt-2">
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
