import { useMemo, useState } from "react";
import { SUPPORTED_LANGUAGES } from "@fizztype/shared";
import { ModalShell } from "./ModalShell";

interface LanguageModalProps {
  open: boolean;
  currentLanguage: string;
  onClose: () => void;
  onSelectLanguage: (languageId: string) => void;
}

export const LanguageModal = ({
  open,
  currentLanguage,
  onClose,
  onSelectLanguage,
}: LanguageModalProps) => {
  return (
    <ModalShell open={open} onClose={onClose} title="Language">
      {open && (
        <LanguageModalBody
          currentLanguage={currentLanguage}
          onClose={onClose}
          onSelectLanguage={onSelectLanguage}
        />
      )}
    </ModalShell>
  );
};

const LanguageModalBody = ({
  currentLanguage,
  onClose,
  onSelectLanguage,
}: {
  currentLanguage: string;
  onClose: () => void;
  onSelectLanguage: (languageId: string) => void;
}) => {
  const [search, setSearch] = useState("");

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return SUPPORTED_LANGUAGES;
    return SUPPORTED_LANGUAGES.filter(
      (lang) =>
        lang.displayName.toLowerCase().includes(q) ||
        lang.id.toLowerCase().includes(q),
    );
  }, [search]);

  return (
    <div className="flex flex-col gap-3">
      <input
        type="text"
        autoFocus
        value={search}
        onChange={(e) => setSearch(e.target.value)}
        placeholder="Search language..."
        aria-label="Search language"
        className="w-full rounded-lg px-3 py-2 text-sm outline-none"
        style={{
          backgroundColor: "var(--sub-alt-color, #2c2e31)",
          color: "var(--text-color, #d1d0c5)",
        }}
      />
      <div className="max-h-72 overflow-y-auto flex flex-col gap-1">
        {filtered.length === 0 ? (
          <p className="text-sm py-4 text-center" style={{ color: "var(--sub-color, #646669)" }}>
            No matching language.
          </p>
        ) : (
          filtered.map((lang) => {
            const active = lang.id === currentLanguage;
            return (
              <button
                key={lang.id}
                type="button"
                onClick={() => {
                  onSelectLanguage(lang.id);
                  onClose();
                }}
                className="flex items-center justify-between px-3 py-2 rounded-lg text-sm cursor-pointer text-left transition-colors"
                style={{
                  backgroundColor: active
                    ? "var(--main-color, #e2b714)"
                    : "transparent",
                  color: active
                    ? "var(--bg-color, #323437)"
                    : "var(--text-color, #d1d0c5)",
                }}
              >
                <span>{lang.displayName}</span>
                {lang.rightToLeft && <span className="text-xs opacity-75">RTL</span>}
              </button>
            );
          })
        )}
      </div>
    </div>
  );
};
