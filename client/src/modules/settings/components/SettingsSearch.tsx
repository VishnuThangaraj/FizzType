import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faSearch, faTimes } from "@fortawesome/free-solid-svg-icons";

interface SettingsSearchProps {
  query: string;
  onChange: (next: string) => void;
}

export const SettingsSearch = ({ query, onChange }: SettingsSearchProps) => {
  return (
    <div
      className="flex items-center gap-3 px-4 py-2.5 rounded-xl font-mono text-sm"
      style={{
        backgroundColor: "var(--sub-alt-color)",
        color: "var(--text-color)",
      }}
    >
      <FontAwesomeIcon
        icon={faSearch}
        className="text-sm"
        style={{ color: "var(--sub-color)" }}
      />
      <input
        type="text"
        value={query}
        onChange={(e) => onChange(e.target.value)}
        placeholder="Search settings..."
        aria-label="Search settings"
        className="flex-1 bg-transparent outline-none"
        style={{ color: "var(--text-color)" }}
      />
      {query && (
        <button
          type="button"
          onClick={() => onChange("")}
          aria-label="Clear settings search"
          className="cursor-pointer p-1 hover:opacity-80"
          style={{ color: "var(--sub-color)" }}
        >
          <FontAwesomeIcon icon={faTimes} />
        </button>
      )}
    </div>
  );
};
