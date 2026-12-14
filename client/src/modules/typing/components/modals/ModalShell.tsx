import { useEffect, useRef, type ReactNode } from "react";

interface ModalShellProps {
  open: boolean;
  onClose: () => void;
  title: string;
  maxWidthClass?: string;
  children: ReactNode;
}

export const ModalShell = ({
  open,
  onClose,
  title,
  maxWidthClass = "max-w-md",
  children,
}: ModalShellProps) => {
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        e.stopPropagation();
        onClose();
      }
    };
    window.addEventListener("keydown", onKeyDown, true);
    return () => window.removeEventListener("keydown", onKeyDown, true);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 px-4 py-6"
      data-modal-open="true"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) {
          onClose();
        }
      }}
    >
      <div
        ref={containerRef}
        role="dialog"
        aria-modal="true"
        aria-label={title}
        className={`w-full ${maxWidthClass} rounded-xl p-6 shadow-2xl border`}
        style={{
          backgroundColor: "var(--bg-color, #323437)",
          borderColor: "var(--sub-alt-color, #2c2e31)",
          color: "var(--text-color, #d1d0c5)",
        }}
        onMouseDown={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-semibold" style={{ color: "var(--text-color, #d1d0c5)" }}>
            {title}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label={`Close ${title}`}
            className="text-sm px-2 py-1 rounded cursor-pointer transition-colors hover:opacity-80"
            style={{ color: "var(--sub-color, #646669)" }}
          >
            esc
          </button>
        </div>
        {children}
      </div>
    </div>
  );
};
