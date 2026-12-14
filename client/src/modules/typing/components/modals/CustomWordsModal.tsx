import { useState, type FormEvent } from "react";
import { ModalShell } from "./ModalShell";

interface CustomWordsModalProps {
  open: boolean;
  initialWords: number;
  onClose: () => void;
  onApply: (words: number) => void;
}

export const CustomWordsModal = ({
  open,
  initialWords,
  onClose,
  onApply,
}: CustomWordsModalProps) => {
  return (
    <ModalShell open={open} onClose={onClose} title="Custom word amount">
      {open && (
        <CustomWordsModalBody
          key={initialWords}
          initialWords={initialWords}
          onClose={onClose}
          onApply={onApply}
        />
      )}
    </ModalShell>
  );
};

const CustomWordsModalBody = ({
  initialWords,
  onClose,
  onApply,
}: {
  initialWords: number;
  onClose: () => void;
  onApply: (words: number) => void;
}) => {
  const [value, setValue] = useState(String(initialWords));
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const trimmed = value.trim();
    if (!/^\d+$/.test(trimmed)) {
      setError("Enter a whole number of words (0 for infinite).");
      return;
    }
    const parsed = Number.parseInt(trimmed, 10);
    if (!Number.isSafeInteger(parsed) || parsed < 0 || parsed > 10000) {
      setError("Word amount must be between 0 and 10000.");
      return;
    }
    onApply(parsed);
    onClose();
  };

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-3">
      <label className="text-xs" style={{ color: "var(--sub-color, #646669)" }}>
        Word count (0 for infinite words mode)
      </label>
      <input
        type="number"
        min={0}
        max={10000}
        autoFocus
        value={value}
        onChange={(e) => {
          setValue(e.target.value);
          setError(null);
        }}
        aria-label="Custom word amount value"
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
