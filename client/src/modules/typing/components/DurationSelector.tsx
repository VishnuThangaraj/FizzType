import { useState } from "react";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faSearch, faTools, faPen } from "@fortawesome/free-solid-svg-icons";
import { typingDuration } from "../constant/typing-duration.constant";
import useTyping from "../hooks/use-typing";
import { useTheme } from "../../../shared/context";

const WORD_AMOUNTS = [10, 25, 50, 100] as const;

type QuoteLengthValue = 0 | 1 | 2 | 3 | -1 | -2 | -3;

const QUOTE_GROUPS: Array<{ id: string; label: string; lengths: QuoteLengthValue[] }> = [
  { id: "all", label: "all", lengths: [0, 1, 2, 3] },
  { id: "short", label: "short", lengths: [0] },
  { id: "medium", label: "medium", lengths: [1] },
  { id: "long", label: "long", lengths: [2] },
  { id: "thicc", label: "thicc", lengths: [3] },
];

export interface DurationSelectorProps {
  onOpenCustomDuration?: () => void;
  onOpenCustomWords?: () => void;
  onOpenQuoteSearch?: () => void;
  onOpenCustomText?: () => void;
}

const DurationSelector = ({
  onOpenCustomDuration,
  onOpenCustomWords,
  onOpenQuoteSearch,
  onOpenCustomText,
}: DurationSelectorProps) => {
  const { accent, primary, secondary, tertiary } = useTheme();
  const {
    config,
    updateConfig,
    duration,
    setDuration,
    specificQuoteId,
    setSpecificQuoteId,
  } = useTyping();
  const [hoveredItem, setHoveredItem] = useState<number | string | null>(null);

  const getItemColor = (isActive: boolean, isHovered: boolean) => {
    if (isActive) return accent;
    if (isHovered) return tertiary;
    return primary;
  };

  if (config.mode === "zen") {
    return null;
  }

  if (config.mode === "custom") {
    return (
      <div
        className="flex gap-4 py-2 px-5 rounded-lg items-center text-sm"
        style={{ backgroundColor: secondary }}
      >
        <button
          type="button"
          className="cursor-pointer flex items-center gap-1.5 transition-colors"
          style={{
            color: getItemColor(true, hoveredItem === "custom-change"),
          }}
          onMouseEnter={() => setHoveredItem("custom-change")}
          onMouseLeave={() => setHoveredItem(null)}
          onClick={() => onOpenCustomText?.()}
        >
          <FontAwesomeIcon icon={faPen} className="text-xs" />
          change
        </button>
      </div>
    );
  }

  if (config.mode === "quote") {
    const activeLengths = config.quoteLength;
    const isGroupActive = (lengths: QuoteLengthValue[]) =>
      !specificQuoteId &&
      lengths.length === activeLengths.length &&
      lengths.every((val) => activeLengths.includes(val));

    return (
      <div
        className="flex gap-5 py-2 px-5 rounded-lg items-center text-sm"
        style={{ backgroundColor: secondary }}
      >
        {QUOTE_GROUPS.map((group) => {
          const active = isGroupActive(group.lengths);
          const hovered = hoveredItem === group.id;
          return (
            <button
              key={group.id}
              type="button"
              className="cursor-pointer transition-colors"
              style={{ color: getItemColor(active, hovered) }}
              onMouseEnter={() => setHoveredItem(group.id)}
              onMouseLeave={() => setHoveredItem(null)}
              onClick={() => {
                setSpecificQuoteId(null);
                updateConfig({ quoteLength: group.lengths });
              }}
            >
              {group.label}
            </button>
          );
        })}

        <button
          type="button"
          aria-label="Search quotes"
          className="cursor-pointer transition-colors text-sm"
          style={{
            color: getItemColor(
              Boolean(specificQuoteId),
              hoveredItem === "quote-search",
            ),
          }}
          onMouseEnter={() => setHoveredItem("quote-search")}
          onMouseLeave={() => setHoveredItem(null)}
          onClick={() => onOpenQuoteSearch?.()}
        >
          <FontAwesomeIcon icon={faSearch} />
        </button>
      </div>
    );
  }

  if (config.mode === "words") {
    const isCustomWords = !WORD_AMOUNTS.includes(
      config.words as (typeof WORD_AMOUNTS)[number],
    );
    return (
      <div
        className="flex gap-5 py-2 px-5 rounded-lg items-center text-sm"
        style={{ backgroundColor: secondary }}
      >
        {WORD_AMOUNTS.map((value) => {
          const isActive = config.words === value;
          const isHovered = hoveredItem === `words-${value}`;
          return (
            <button
              key={value}
              type="button"
              className="cursor-pointer transition-colors"
              style={{ color: getItemColor(isActive, isHovered) }}
              onMouseEnter={() => setHoveredItem(`words-${value}`)}
              onMouseLeave={() => setHoveredItem(null)}
              onClick={() => updateConfig({ words: value })}
            >
              {value}
            </button>
          );
        })}

        <button
          type="button"
          aria-label="Custom word amount"
          className="cursor-pointer transition-colors text-sm flex items-center gap-1"
          style={{
            color: getItemColor(isCustomWords, hoveredItem === "words-tools"),
          }}
          onMouseEnter={() => setHoveredItem("words-tools")}
          onMouseLeave={() => setHoveredItem(null)}
          onClick={() => onOpenCustomWords?.()}
        >
          <FontAwesomeIcon icon={faTools} />
          {isCustomWords && <span className="text-xs">{config.words}</span>}
        </button>
      </div>
    );
  }

  const isToolsActive = typingDuration.indexOf(duration) === -1;
  const isToolsHovered = hoveredItem === "tools";

  return (
    <div
      className="flex gap-5 py-2 px-5 rounded-lg items-center text-sm"
      style={{ backgroundColor: secondary }}
    >
      {typingDuration.map((value, index) => {
        const isActive = duration === value;
        const isHovered = hoveredItem === value;

        return (
          <button
            key={`typing-duration-selctor-${index}`}
            type="button"
            className="cursor-pointer transition-colors"
            style={{ color: getItemColor(isActive, isHovered) }}
            onMouseEnter={() => setHoveredItem(value)}
            onMouseLeave={() => setHoveredItem(null)}
            onClick={() => setDuration(value)}
          >
            {value}
          </button>
        );
      })}

      <button
        type="button"
        aria-label="Custom test duration"
        className="cursor-pointer transition-colors text-sm flex items-center gap-1"
        style={{ color: getItemColor(isToolsActive, isToolsHovered) }}
        onMouseEnter={() => setHoveredItem("tools")}
        onMouseLeave={() => setHoveredItem(null)}
        onClick={() => onOpenCustomDuration?.()}
      >
        <FontAwesomeIcon icon={faTools} />
        {isToolsActive && <span className="text-xs">{duration}s</span>}
      </button>
    </div>
  );
};

export default DurationSelector;
