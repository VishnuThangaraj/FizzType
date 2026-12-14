import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faArrowPointer } from "@fortawesome/free-solid-svg-icons";

interface FocusOverlayProps {
  onFocus: () => void;
  isFocused?: boolean;
  showWarning?: boolean;
}

const FocusOverlay = ({
  onFocus,
  isFocused,
  showWarning = true,
}: FocusOverlayProps) => {
  if (!showWarning) return null;

  return (
    <button
      type="button"
      onClick={onFocus}
      aria-label="Focus typing area"
      className={`absolute inset-0 z-20 flex items-center justify-center cursor-pointer select-none transition-opacity duration-300 ease-out bg-transparent border-0 ${
        isFocused
          ? "opacity-0 pointer-events-none"
          : "opacity-100 pointer-events-auto"
      }`}
    >
      <div
        className="flex items-center gap-2.5 px-4 py-2 text-base font-normal tracking-wide transition-transform hover:scale-105 duration-150"
        style={{ color: "var(--text-color)" }}
      >
        <FontAwesomeIcon icon={faArrowPointer} className="text-sm" />
        <span>Click here or press any key to focus</span>
      </div>
    </button>
  );
};

export default FocusOverlay;
