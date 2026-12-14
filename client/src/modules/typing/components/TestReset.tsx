import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faArrowRotateRight } from "@fortawesome/free-solid-svg-icons";

interface TestResetProps {
  handleTestReset?: () => void;
  disabled?: boolean;
}

const TestReset = ({ handleTestReset, disabled = false }: TestResetProps) => {
  return (
    <button
      type="button"
      aria-label="Restart test"
      title="Restart test"
      disabled={disabled}
      className={`cursor-pointer p-2 rounded transition-opacity ${
        disabled ? "opacity-25 cursor-not-allowed" : "opacity-60 hover:opacity-100"
      }`}
      style={{ color: "var(--sub-color)" }}
      onClick={handleTestReset}
    >
      <FontAwesomeIcon icon={faArrowRotateRight} />
    </button>
  );
};

export default TestReset;
