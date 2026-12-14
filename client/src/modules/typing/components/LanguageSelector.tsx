import { useState } from "react";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faEarthAmericas } from "@fortawesome/free-solid-svg-icons";
import useTyping from "../hooks/use-typing";
import { LanguageModal } from "./modals/LanguageModal";

const LanguageSelector = () => {
  const { config, updateConfig } = useTyping();
  const [open, setOpen] = useState(false);

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        aria-label="Change language"
        className="flex gap-2 items-center cursor-pointer mb-1 text-sm transition-colors hover:opacity-80"
        style={{ color: "var(--sub-color, #646669)" }}
      >
        <FontAwesomeIcon icon={faEarthAmericas} />
        <span>{config.language.replace(/_/g, " ")}</span>
      </button>

      <LanguageModal
        open={open}
        currentLanguage={config.language}
        onClose={() => setOpen(false)}
        onSelectLanguage={(languageId) => updateConfig({ language: languageId })}
      />
    </>
  );
};

export default LanguageSelector;
