import { useState, type FormEvent } from "react";
import type { ImportConfigResult } from "../../../shared/context";
import { ModalShell } from "../../typing/components/modals/ModalShell";

interface ImportExportModalProps {
  open: boolean;
  mode: "import" | "export";
  exportedJson: string;
  onClose: () => void;
  onImport: (jsonString: string) => ImportConfigResult;
}

export const ImportExportModal = ({
  open,
  mode,
  exportedJson,
  onClose,
  onImport,
}: ImportExportModalProps) => {
  return (
    <ModalShell
      open={open}
      onClose={onClose}
      title={mode === "import" ? "Import settings JSON" : "Export settings JSON"}
      maxWidthClass="max-w-xl"
    >
      {open && (
        <ImportExportBody
          key={mode}
          mode={mode}
          exportedJson={exportedJson}
          onClose={onClose}
          onImport={onImport}
        />
      )}
    </ModalShell>
  );
};

const ImportExportBody = ({
  mode,
  exportedJson,
  onClose,
  onImport,
}: {
  mode: "import" | "export";
  exportedJson: string;
  onClose: () => void;
  onImport: (jsonString: string) => ImportConfigResult;
}) => {
  const [text, setText] = useState(mode === "export" ? exportedJson : "");
  const [error, setError] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (mode === "export") {
      navigator.clipboard
        ?.writeText(exportedJson)
        .then(() => {
          setCopied(true);
          setTimeout(() => setCopied(false), 1800);
        })
        .catch(() => {});
      return;
    }

    const res = onImport(text);
    if (!res.ok) {
      setError(res.error ?? "Failed to import settings.");
      return;
    }
    onClose();
  };

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-3 font-mono">
      <textarea
        rows={10}
        readOnly={mode === "export"}
        value={text}
        onChange={(e) => {
          setText(e.target.value);
          setError(null);
        }}
        placeholder='{"theme": "dracula", "fontSize": 2}'
        aria-label={mode === "import" ? "Settings JSON input" : "Exported settings JSON"}
        className="w-full rounded-lg p-3 text-xs outline-none border"
        style={{
          backgroundColor: "var(--sub-alt-color)",
          borderColor: error ? "var(--error-color)" : "transparent",
          color: "var(--text-color)",
        }}
      />
      {error && (
        <p role="alert" className="text-xs" style={{ color: "var(--error-color)" }}>
          {error}
        </p>
      )}
      <div className="flex justify-end gap-2">
        <button
          type="button"
          onClick={onClose}
          className="px-4 py-2 rounded-lg text-xs cursor-pointer"
          style={{
            backgroundColor: "var(--sub-alt-color)",
            color: "var(--sub-color)",
          }}
        >
          Close
        </button>
        <button
          type="submit"
          className="px-4 py-2 rounded-lg text-xs font-medium cursor-pointer"
          style={{
            backgroundColor: "var(--main-color)",
            color: "var(--bg-color)",
          }}
        >
          {mode === "import" ? "Import" : copied ? "Copied!" : "Copy JSON"}
        </button>
      </div>
    </form>
  );
};
