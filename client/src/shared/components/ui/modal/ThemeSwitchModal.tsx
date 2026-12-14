import { useEffect, useMemo, useRef, useState } from "react";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faSearch, faCheck, faStar as faStarSolid } from "@fortawesome/free-solid-svg-icons";
import { faStar as faStarRegular } from "@fortawesome/free-regular-svg-icons";
import { useTheme } from "../../../context";
import type { Theme } from "../../../context/theme.types";

interface ThemeSwitchModalProps {
  open: boolean;
  onClose: () => void;
}

const ThemeSwitchModal = ({ open, onClose }: ThemeSwitchModalProps) => {
  if (!open) return null;
  return <ThemeSwitchModalContent onClose={onClose} />;
};

const ThemeSwitchModalContent = ({ onClose }: { onClose: () => void }) => {
  const {
    themeId,
    accent,
    primary,
    tertiary,
    secondary,
    background,
    availableThemes,
    themes,
    favThemes,
    setTheme,
    previewTheme,
    toggleFavoriteTheme,
  } = useTheme();

  const [originalThemeId] = useState<string>(themeId);
  const [search, setSearch] = useState("");
  const [selectedIndex, setSelectedIndex] = useState(() => {
    const idx = availableThemes.findIndex((t) => t.id === themeId);
    return idx >= 0 ? idx : 0;
  });
  const inputRef = useRef<HTMLInputElement>(null);
  const listRef = useRef<HTMLDivElement>(null);
  const itemRefs = useRef<(HTMLDivElement | null)[]>([]);
  const isAppliedRef = useRef(false);

  // Filter themes based on search input (favorites listed first)
  const filteredThemes = useMemo(() => {
    const q = search.trim().toLowerCase();
    const matched = !q
      ? availableThemes
      : availableThemes.filter(
          (t) =>
            t.name.toLowerCase().includes(q) ||
            t.id.toLowerCase().includes(q),
        );
    return [...matched].sort((a, b) => {
      const aFav = favThemes.includes(a.id) ? 0 : 1;
      const bFav = favThemes.includes(b.id) ? 0 : 1;
      if (aFav !== bFav) return aFav - bFav;
      return a.name.localeCompare(b.name);
    });
  }, [availableThemes, favThemes, search]);

  const safeSelectedIndex =
    filteredThemes.length === 0
      ? 0
      : Math.min(selectedIndex, filteredThemes.length - 1);

  // Focus search input on mount & revert preview on unmount if not applied
  useEffect(() => {
    const focusTimer = setTimeout(() => {
      inputRef.current?.focus();
    }, 50);

    return () => {
      clearTimeout(focusTimer);
      if (!isAppliedRef.current) {
        previewTheme(null);
      }
    };
  }, [previewTheme]);

  // Handle keyboard navigation
  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (filteredThemes.length === 0) {
      if (e.key === "Escape") {
        e.preventDefault();
        handleClose();
      }
      return;
    }

    if (e.key === "ArrowDown") {
      e.preventDefault();
      const nextIndex = (safeSelectedIndex + 1) % filteredThemes.length;
      setSelectedIndex(nextIndex);
      previewTheme(filteredThemes[nextIndex].id);
      itemRefs.current[nextIndex]?.scrollIntoView({ block: "nearest" });
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      const prevIndex =
        (safeSelectedIndex - 1 + filteredThemes.length) % filteredThemes.length;
      setSelectedIndex(prevIndex);
      previewTheme(filteredThemes[prevIndex].id);
      itemRefs.current[prevIndex]?.scrollIntoView({ block: "nearest" });
    } else if (e.key === "Enter") {
      e.preventDefault();
      const selected = filteredThemes[safeSelectedIndex];
      if (selected) {
        handleApply(selected);
      }
    } else if (e.key === "Escape") {
      e.preventDefault();
      handleClose();
    }
  };

  const handleApply = (theme: Theme) => {
    isAppliedRef.current = true;
    setTheme(theme.id);
    onClose();
  };

  const handleClose = () => {
    isAppliedRef.current = false;
    previewTheme(null);
    onClose();
  };

  const handleHoverTheme = (theme: Theme, index: number) => {
    setSelectedIndex(index);
    previewTheme(theme.id);
  };

  return (
    <div
      data-modal-open="true"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 transition-opacity duration-200"
      onClick={handleClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Theme selector"
        className="relative w-full max-w-xl rounded-2xl p-5 shadow-2xl flex flex-col gap-3 border-4 select-none font-mono"
        style={{
          backgroundColor: background,
          borderColor: secondary,
          borderWidth: "4px",
          borderStyle: "solid",
          color: tertiary,
        }}
        onClick={(e) => e.stopPropagation()}
        onKeyDown={handleKeyDown}
      >
        {/* Search Header */}
        <div className="flex items-center gap-3 px-2 py-1">
          <FontAwesomeIcon
            icon={faSearch}
            className="text-base"
            style={{ color: primary }}
          />
          <input
            ref={inputRef}
            type="text"
            placeholder="Theme..."
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setSelectedIndex(0);
            }}
            onKeyDown={(e) => {
              e.stopPropagation();
              handleKeyDown(e);
            }}
            className="w-full bg-transparent outline-none font-mono text-base placeholder:text-base tracking-wide"
            style={{
              color: tertiary,
            }}
          />
        </div>

        {/* Theme List */}
        <div
          ref={listRef}
          className="flex flex-col max-h-[60vh] overflow-y-auto no-scrollbar scrollbar-none [&::-webkit-scrollbar]:hidden pr-1"
          style={{
            scrollbarWidth: "none",
            msOverflowStyle: "none",
          }}
        >
          {filteredThemes.length === 0 ? (
            <div
              className="py-8 text-center text-sm font-mono"
              style={{ color: primary }}
            >
              no themes found
            </div>
          ) : (
            filteredThemes.map((theme, index) => {
              const isHighlighted = index === safeSelectedIndex;
              const activeSelectedTheme =
                themes[themeId] || themes[originalThemeId];
              const isSelected =
                theme.id === themeId ||
                theme.id === originalThemeId ||
                (activeSelectedTheme &&
                  theme.name.toLowerCase() ===
                    activeSelectedTheme.name.toLowerCase());

              return (
                <div
                  key={theme.id}
                  ref={(el) => {
                    itemRefs.current[index] = el;
                  }}
                  role="button"
                  tabIndex={0}
                  className="flex items-center justify-between px-3 py-2 rounded cursor-pointer transition-all duration-75 text-sm"
                  style={{
                    backgroundColor: isHighlighted ? accent : "transparent",
                    color: isHighlighted ? background : primary,
                  }}
                  onMouseEnter={() => handleHoverTheme(theme, index)}
                  onClick={() => handleApply(theme)}
                >
                  {/* Left: Checkmark & Name */}
                  <div className="flex items-center gap-2">
                    <span className="w-4 inline-flex items-center justify-center">
                      {isSelected ? (
                        <FontAwesomeIcon
                          icon={faCheck}
                          className="text-xs"
                          style={{
                            color: isHighlighted ? background : primary,
                          }}
                        />
                      ) : null}
                    </span>
                    <span
                      className="font-mono tracking-wider lowercase"
                      style={{
                        color: isHighlighted
                          ? background
                          : isSelected
                          ? tertiary
                          : primary,
                        fontWeight: isHighlighted ? 600 : 400,
                      }}
                    >
                      {theme.name}
                    </span>
                  </div>

                  {/* Right: Color Preview Capsule + Favorite Toggle */}
                  <div className="flex items-center gap-2 shrink-0">
                    <div
                      className="flex items-center gap-1.5 px-2.5 py-1 rounded-full border transition-transform"
                      style={{
                        backgroundColor: theme.background,
                        borderColor: `${theme.primary}40`,
                      }}
                    >
                      <span
                        className="w-2.5 h-2.5 rounded-full shrink-0"
                        style={{ backgroundColor: theme.accent }}
                        title="accent"
                      />
                      <span
                        className="w-2.5 h-2.5 rounded-full shrink-0"
                        style={{ backgroundColor: theme.primary }}
                        title="primary"
                      />
                      <span
                        className="w-2.5 h-2.5 rounded-full shrink-0"
                        style={{ backgroundColor: theme.tertiary }}
                        title="tertiary"
                      />
                    </div>
                    <button
                      type="button"
                      aria-label={
                        favThemes.includes(theme.id)
                          ? `Remove ${theme.name} from favorites`
                          : `Add ${theme.name} to favorites`
                      }
                      onClick={(e) => {
                        e.stopPropagation();
                        toggleFavoriteTheme(theme.id);
                      }}
                      className="p-1 cursor-pointer transition-opacity hover:opacity-100"
                      style={{
                        color: favThemes.includes(theme.id)
                          ? isHighlighted
                            ? background
                            : accent
                          : isHighlighted
                            ? background
                            : primary,
                      }}
                    >
                      <FontAwesomeIcon
                        icon={
                          favThemes.includes(theme.id)
                            ? faStarSolid
                            : faStarRegular
                        }
                        className="text-xs"
                      />
                    </button>
                  </div>
                </div>
              );
            })
          )}
        </div>

        {/* Footer Shortcut Hints */}
        <div
          className="flex items-center justify-center gap-2 pt-2 text-xs font-mono select-none"
          style={{ color: primary }}
        >
          <span
            className="px-1.5 py-0.5 rounded text-[11px]"
            style={{ backgroundColor: secondary, color: tertiary }}
          >
            escape
          </span>
          <span>or</span>
          <span
            className="px-1.5 py-0.5 rounded text-[11px]"
            style={{ backgroundColor: secondary, color: tertiary }}
          >
            ctrl + shift + p
          </span>
          <span>- command line</span>
        </div>
      </div>
    </div>
  );
};

export default ThemeSwitchModal;
