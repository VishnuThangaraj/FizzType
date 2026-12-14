import { useEffect, useMemo, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faCheck,
  faChevronRight,
  faTerminal,
} from "@fortawesome/free-solid-svg-icons";
import useTyping from "../../../../modules/typing/hooks/use-typing";
import {
  buildCommandTree,
  flattenCommands,
  type CommandContextActions,
  type CommandItem,
} from "../../../commandline/commands";
import { useCommandLine } from "../../../context/CommandLineProvider";
import { useTheme } from "../../../context";

interface DisplayCommandRow {
  item: CommandItem;
  label: string;
  isGroup: boolean;
}

export const CommandLineModal = () => {
  const { isOpen, closeCommandLine } = useCommandLine();
  if (!isOpen) return null;
  return <CommandLineModalContent onClose={closeCommandLine} />;
};

const CommandLineModalContent = ({ onClose }: { onClose: () => void }) => {
  const navigate = useNavigate();
  const { openShareModal } = useCommandLine();
  const { config, updateConfig, resetTest } = useTyping();
  const {
    availableThemes,
    themes,
    setTheme,
    previewTheme,
    accent,
    primary,
    secondary,
    tertiary,
    background,
  } = useTheme();

  const [query, setQuery] = useState("");
  const [groupStack, setGroupStack] = useState<CommandItem[]>([]);
  const [selectedIndex, setSelectedIndex] = useState(0);

  const inputRef = useRef<HTMLInputElement>(null);
  const itemRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const appliedRef = useRef(false);

  const themeInfos = useMemo(
    () =>
      availableThemes.map((t) => {
        const full = themes[t.id];
        return {
          id: t.id,
          name: t.name,
          accent: full?.accent ?? accent,
          primary: full?.primary ?? primary,
          secondary: full?.secondary ?? secondary,
          tertiary: full?.tertiary ?? tertiary,
          background: full?.background ?? background,
        };
      }),
    [availableThemes, themes, accent, primary, secondary, tertiary, background],
  );

  const ctx = useMemo<CommandContextActions>(
    () => ({
      config,
      updateConfig,
      setTheme,
      previewTheme,
      availableThemes: themeInfos,
      navigate,
      resetTest,
      openShareModal,
    }),
    [
      config,
      updateConfig,
      setTheme,
      previewTheme,
      themeInfos,
      navigate,
      resetTest,
      openShareModal,
    ],
  );

  const commandTree = useMemo(() => buildCommandTree(themeInfos), [themeInfos]);
  const flattened = useMemo(() => flattenCommands(commandTree), [commandTree]);

  const rows = useMemo<DisplayCommandRow[]>(() => {
    const q = query.trim().toLowerCase();
    const isSingleList =
      q.length > 0 || config.singleListCommandLine === "on";

    if (groupStack.length > 0 && q.length === 0) {
      const currentGroup = groupStack[groupStack.length - 1]!;
      const children = currentGroup.children ?? [];
      return children.map((item) => ({
        item,
        label: item.display,
        isGroup: Boolean(item.children && item.children.length > 0),
      }));
    }

    if (isSingleList) {
      const words = q.split(/\s+/).filter(Boolean);
      return flattened
        .filter((entry) => {
          if (words.length === 0) return true;
          const haystack = [
            entry.searchLabel,
            entry.item.display,
            ...(entry.item.keywords ?? []),
          ]
            .join(" ")
            .toLowerCase();
          return words.every((w) => haystack.includes(w));
        })
        .map((entry) => ({
          item: entry.item,
          label: entry.searchLabel,
          isGroup: false,
        }));
    }

    return commandTree.map((item) => ({
      item,
      label: item.display,
      isGroup: Boolean(item.children && item.children.length > 0),
    }));
  }, [
    query,
    config.singleListCommandLine,
    groupStack,
    flattened,
    commandTree,
  ]);

  const safeIndex =
    rows.length === 0 ? 0 : Math.min(selectedIndex, rows.length - 1);

  useEffect(() => {
    const timer = setTimeout(() => {
      inputRef.current?.focus();
    }, 10);
    return () => {
      clearTimeout(timer);
      if (!appliedRef.current) {
        previewTheme(null);
      }
    };
  }, [previewTheme]);

  const executeRow = (row: DisplayCommandRow) => {
    if (row.isGroup && row.item.children) {
      setGroupStack((prev) => [...prev, row.item]);
      setSelectedIndex(0);
      return;
    }
    appliedRef.current = true;
    row.item.exec?.(ctx);
    onClose();
  };

  const handlePreviewRow = (row: DisplayCommandRow | undefined) => {
    if (!row) return;
    if (row.item.hover) {
      row.item.hover(ctx);
    } else {
      previewTheme(null);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Escape") {
      e.preventDefault();
      e.stopPropagation();
      onClose();
      return;
    }

    if (e.key === "Backspace" && query === "" && groupStack.length > 0) {
      e.preventDefault();
      previewTheme(null);
      setGroupStack((prev) => prev.slice(0, -1));
      setSelectedIndex(0);
      return;
    }

    if (rows.length === 0) return;

    if (e.key === "ArrowDown") {
      e.preventDefault();
      const next = (safeIndex + 1) % rows.length;
      setSelectedIndex(next);
      handlePreviewRow(rows[next]);
      itemRefs.current[next]?.scrollIntoView({ block: "nearest" });
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      const prev = (safeIndex - 1 + rows.length) % rows.length;
      setSelectedIndex(prev);
      handlePreviewRow(rows[prev]);
      itemRefs.current[prev]?.scrollIntoView({ block: "nearest" });
    } else if (e.key === "Enter") {
      e.preventDefault();
      const target = rows[safeIndex];
      if (target) executeRow(target);
    }
  };

  return (
    <div
      data-modal-open="true"
      className="fixed inset-0 z-50 flex items-start justify-center pt-[12vh] bg-black/55 px-4"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) {
          onClose();
        }
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Command line"
        onKeyDown={handleKeyDown}
        className="w-full max-w-xl rounded-xl overflow-hidden shadow-2xl border font-mono"
        style={{
          backgroundColor: background,
          borderColor: secondary,
          color: tertiary,
        }}
        onMouseDown={(e) => e.stopPropagation()}
      >
        {/* Search Input Header */}
        <div
          className="flex items-center gap-3 px-4 py-3 border-b"
          style={{ borderColor: secondary }}
        >
          <FontAwesomeIcon
            icon={faTerminal}
            className="text-sm"
            style={{ color: accent }}
          />
          {groupStack.length > 0 && query === "" && (
            <button
              type="button"
              onClick={() => {
                previewTheme(null);
                setGroupStack((prev) => prev.slice(0, -1));
                setSelectedIndex(0);
              }}
              className="text-xs px-2 py-0.5 rounded cursor-pointer"
              style={{ backgroundColor: secondary, color: accent }}
            >
              {groupStack.map((g) => g.display).join(" > ")}
            </button>
          )}
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setSelectedIndex(0);
            }}
            placeholder="Type a command, theme, mode, or setting..."
            aria-label="Command line search"
            className="flex-1 bg-transparent outline-none text-sm"
            style={{ color: tertiary }}
          />
        </div>

        {/* Command List */}
        <div className="max-h-80 overflow-y-auto py-1">
          {rows.length === 0 ? (
            <p className="px-4 py-6 text-sm text-center" style={{ color: primary }}>
              No matching commands found.
            </p>
          ) : (
            rows.map((row, index) => {
              const selected = index === safeIndex;
              const active = row.item.isActive?.(ctx) ?? false;
              const themeMatch = row.item.id.startsWith("theme:")
                ? themeInfos.find((t) => `theme:${t.id}` === row.item.id)
                : null;

              return (
                <button
                  key={row.item.id}
                  ref={(el) => {
                    itemRefs.current[index] = el;
                  }}
                  type="button"
                  onMouseEnter={() => {
                    setSelectedIndex(index);
                    handlePreviewRow(row);
                  }}
                  onClick={() => executeRow(row)}
                  className="w-full px-4 py-2 text-left text-sm flex items-center justify-between cursor-pointer transition-colors"
                  style={{
                    backgroundColor: selected ? secondary : "transparent",
                    color: selected ? accent : tertiary,
                  }}
                >
                  <span className="flex items-center gap-2">
                    {active && (
                      <FontAwesomeIcon
                        icon={faCheck}
                        className="text-xs"
                        style={{ color: accent }}
                      />
                    )}
                    <span>{row.label}</span>
                  </span>

                  <span className="flex items-center gap-2">
                    {themeMatch && (
                      <span
                        className="flex items-center gap-1 px-2 py-0.5 rounded-full"
                        style={{ backgroundColor: themeMatch.background }}
                      >
                        <span
                          className="w-2.5 h-2.5 rounded-full"
                          style={{ backgroundColor: themeMatch.accent }}
                        />
                        <span
                          className="w-2.5 h-2.5 rounded-full"
                          style={{ backgroundColor: themeMatch.primary }}
                        />
                        <span
                          className="w-2.5 h-2.5 rounded-full"
                          style={{ backgroundColor: themeMatch.tertiary }}
                        />
                      </span>
                    )}
                    {row.isGroup && (
                      <FontAwesomeIcon
                        icon={faChevronRight}
                        className="text-xs opacity-60"
                      />
                    )}
                  </span>
                </button>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
};
