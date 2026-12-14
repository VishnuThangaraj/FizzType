import { useEffect, useMemo, useState } from "react";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faStar as faStarSolid } from "@fortawesome/free-solid-svg-icons";
import { faStar as faStarRegular } from "@fortawesome/free-regular-svg-icons";
import { loadQuotesForLanguage, type QuoteAsset } from "../../engine/words-generator";
import { ModalShell } from "./ModalShell";

const FAVORITE_QUOTES_KEY = "fizztype_favorite_quotes_v1";

function loadFavorites(): number[] {
  try {
    const raw = localStorage.getItem(FAVORITE_QUOTES_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as number[];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function saveFavorites(ids: number[]): void {
  try {
    localStorage.setItem(FAVORITE_QUOTES_KEY, JSON.stringify(ids));
  } catch {
    // ignore storage errors
  }
}

function getQuoteGroup(length: number): "short" | "medium" | "long" | "thicc" {
  if (length <= 100) return "short";
  if (length <= 300) return "medium";
  if (length <= 600) return "long";
  return "thicc";
}

interface QuoteSearchModalProps {
  open: boolean;
  language: string;
  onClose: () => void;
  onSelectQuote: (quoteId: number) => void;
}

export const QuoteSearchModal = ({
  open,
  language,
  onClose,
  onSelectQuote,
}: QuoteSearchModalProps) => {
  return (
    <ModalShell
      open={open}
      onClose={onClose}
      title="Quote search"
      maxWidthClass="max-w-2xl"
    >
      {open && (
        <QuoteSearchModalBody
          language={language}
          onClose={onClose}
          onSelectQuote={onSelectQuote}
        />
      )}
    </ModalShell>
  );
};

const QuoteSearchModalBody = ({
  language,
  onClose,
  onSelectQuote,
}: {
  language: string;
  onClose: () => void;
  onSelectQuote: (quoteId: number) => void;
}) => {
  const [quotes, setQuotes] = useState<QuoteAsset[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [group, setGroup] = useState<"all" | "short" | "medium" | "long" | "thicc" | "favorites">(
    "all",
  );
  const [favorites, setFavorites] = useState<number[]>(loadFavorites);

  useEffect(() => {
    let active = true;
    loadQuotesForLanguage(language).then((loaded) => {
      if (active) {
        setQuotes(loaded);
        setLoading(false);
      }
    });
    return () => {
      active = false;
    };
  }, [language]);

  const toggleFavorite = (id: number) => {
    setFavorites((prev) => {
      const next = prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id];
      saveFavorites(next);
      return next;
    });
  };

  const filteredQuotes = useMemo(() => {
    const q = search.trim().toLowerCase();
    return quotes.filter((quote) => {
      const quoteGroup = getQuoteGroup(quote.length || quote.text.length);
      if (group === "favorites" && !favorites.includes(quote.id)) return false;
      if (group !== "all" && group !== "favorites" && quoteGroup !== group) return false;
      if (!q) return true;
      return (
        quote.text.toLowerCase().includes(q) ||
        quote.source.toLowerCase().includes(q) ||
        String(quote.id) === q.replace(/^#/, "")
      );
    });
  }, [quotes, search, group, favorites]);

  return (
    <div className="flex flex-col gap-3">
      <input
        type="text"
        autoFocus
        value={search}
        onChange={(e) => setSearch(e.target.value)}
        placeholder="Search by quote text, source, or #id..."
        aria-label="Search quotes"
        className="w-full rounded-lg px-3 py-2 text-sm outline-none"
        style={{
          backgroundColor: "var(--sub-alt-color, #2c2e31)",
          color: "var(--text-color, #d1d0c5)",
        }}
      />

      <div className="flex flex-wrap gap-2 text-xs">
        {(["all", "short", "medium", "long", "thicc", "favorites"] as const).map((item) => (
          <button
            key={item}
            type="button"
            onClick={() => setGroup(item)}
            className="px-3 py-1 rounded-md cursor-pointer capitalize"
            style={{
              backgroundColor:
                group === item
                  ? "var(--main-color, #e2b714)"
                  : "var(--sub-alt-color, #2c2e31)",
              color:
                group === item ? "var(--bg-color, #323437)" : "var(--text-color, #d1d0c5)",
            }}
          >
            {item}
          </button>
        ))}
      </div>

      <div className="max-h-72 overflow-y-auto flex flex-col gap-2 pr-1">
        {loading && (
          <p className="text-sm py-4 text-center" style={{ color: "var(--sub-color, #646669)" }}>
            Loading quotes...
          </p>
        )}
        {!loading && filteredQuotes.length === 0 && (
          <p className="text-sm py-4 text-center" style={{ color: "var(--sub-color, #646669)" }}>
            No matching quotes found.
          </p>
        )}
        {filteredQuotes.map((quote) => {
          const isFav = favorites.includes(quote.id);
          return (
            <div
              key={quote.id}
              className="rounded-lg p-3 flex items-start justify-between gap-3 transition-colors"
              style={{ backgroundColor: "var(--sub-alt-color, #2c2e31)" }}
            >
              <button
                type="button"
                onClick={() => {
                  onSelectQuote(quote.id);
                  onClose();
                }}
                className="text-left flex-1 cursor-pointer"
              >
                <p className="text-sm line-clamp-2" style={{ color: "var(--text-color, #d1d0c5)" }}>
                  {quote.text}
                </p>
                <p className="text-xs mt-1" style={{ color: "var(--sub-color, #646669)" }}>
                  #{quote.id} · {quote.source} · {getQuoteGroup(quote.length || quote.text.length)}
                </p>
              </button>
              <button
                type="button"
                aria-label={isFav ? `Unfavorite quote ${quote.id}` : `Favorite quote ${quote.id}`}
                onClick={() => toggleFavorite(quote.id)}
                className="cursor-pointer p-1"
                style={{
                  color: isFav ? "var(--main-color, #e2b714)" : "var(--sub-color, #646669)",
                }}
              >
                <FontAwesomeIcon icon={isFav ? faStarSolid : faStarRegular} />
              </button>
            </div>
          );
        })}
      </div>
    </div>
  );
};
