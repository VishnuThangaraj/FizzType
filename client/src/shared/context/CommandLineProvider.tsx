import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import useTyping from "../../modules/typing/hooks/use-typing";

export interface CommandLineContextValue {
  isOpen: boolean;
  openCommandLine: () => void;
  closeCommandLine: () => void;
  toggleCommandLine: () => void;
  shareModalOpen: boolean;
  openShareModal: () => void;
  closeShareModal: () => void;
}

const CommandLineContext = createContext<CommandLineContextValue | null>(null);

export const CommandLineProvider = ({ children }: { children: ReactNode }) => {
  const parent = useContext(CommandLineContext);
  if (parent) {
    return <>{children}</>;
  }
  return <CommandLineProviderInner>{children}</CommandLineProviderInner>;
};

const CommandLineProviderInner = ({ children }: { children: ReactNode }) => {
  const { config, isTypingStarted } = useTyping();
  const [isOpen, setIsOpen] = useState(false);
  const [shareModalOpen, setShareModalOpen] = useState(false);

  const openCommandLine = useCallback(() => setIsOpen(true), []);
  const closeCommandLine = useCallback(() => setIsOpen(false), []);
  const toggleCommandLine = useCallback(() => setIsOpen((prev) => !prev), []);

  const openShareModal = useCallback(() => setShareModalOpen(true), []);
  const closeShareModal = useCallback(() => setShareModalOpen(false), []);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.shiftKey && e.key.toLowerCase() === "p") {
        e.preventDefault();
        setIsOpen((prev) => !prev);
        return;
      }

      if (e.key === "Escape") {
        // If another modal (e.g. CustomTextModal, ThemeSwitchModal) is open, let it handle Escape
        if (document.querySelector('[data-modal-open="true"]')) {
          return;
        }
        // When quickRestart="esc" and test is actively running, WordsInput owns Escape
        if (config.quickRestart === "esc" && isTypingStarted) {
          return;
        }
        e.preventDefault();
        setIsOpen(true);
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [config.quickRestart, isTypingStarted]);

  const value = useMemo<CommandLineContextValue>(
    () => ({
      isOpen,
      openCommandLine,
      closeCommandLine,
      toggleCommandLine,
      shareModalOpen,
      openShareModal,
      closeShareModal,
    }),
    [
      isOpen,
      openCommandLine,
      closeCommandLine,
      toggleCommandLine,
      shareModalOpen,
      openShareModal,
      closeShareModal,
    ],
  );

  return (
    <CommandLineContext.Provider value={value}>
      {children}
    </CommandLineContext.Provider>
  );
};

// eslint-disable-next-line react-refresh/only-export-components
export function useCommandLine(): CommandLineContextValue {
  const ctx = useContext(CommandLineContext);
  if (!ctx) {
    throw new Error("useCommandLine must be used inside CommandLineProvider");
  }
  return ctx;
}
