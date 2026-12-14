import { ModalShell } from "../../typing/components/modals/ModalShell";

interface ResetSettingsModalProps {
  open: boolean;
  onClose: () => void;
  onConfirm: () => void;
}

export const ResetSettingsModal = ({
  open,
  onClose,
  onConfirm,
}: ResetSettingsModalProps) => {
  return (
    <ModalShell open={open} onClose={onClose} title="Reset settings">
      <div className="flex flex-col gap-4 font-mono text-sm">
        <p style={{ color: "var(--sub-color)" }}>
          This will reset all FizzType settings (including theme, caret, input, and keymap preferences) back to defaults.
        </p>
        <div className="flex justify-end gap-2">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded-lg text-xs cursor-pointer"
            style={{
              backgroundColor: "var(--sub-alt-color)",
              color: "var(--text-color)",
            }}
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={() => {
              onConfirm();
              onClose();
            }}
            className="px-4 py-2 rounded-lg text-xs font-medium cursor-pointer"
            style={{
              backgroundColor: "var(--error-color)",
              color: "var(--bg-color)",
            }}
          >
            Confirm reset
          </button>
        </div>
      </div>
    </ModalShell>
  );
};
