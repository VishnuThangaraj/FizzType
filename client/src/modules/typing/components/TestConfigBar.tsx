import { useState } from "react";
import useTyping from "../hooks/use-typing";
import DurationSelector from "./DurationSelector";
import FilterGroup from "./FilterGroup";
import ModeSelector from "./ModeSelector";
import { CustomDurationModal } from "./modals/CustomDurationModal";
import { CustomTextModal } from "./modals/CustomTextModal";
import { CustomWordsModal } from "./modals/CustomWordsModal";
import { QuoteSearchModal } from "./modals/QuoteSearchModal";

type ActiveModal =
  | null
  | "custom-duration"
  | "custom-words"
  | "quote-search"
  | "custom-text";

export const TestConfigBar = () => {
  const {
    config,
    updateConfig,
    customText,
    setCustomText,
    setSpecificQuoteId,
    resetTest,
  } = useTyping();
  const [activeModal, setActiveModal] = useState<ActiveModal>(null);

  const showFilters =
    config.mode === "time" || config.mode === "words" || config.mode === "custom";

  return (
    <>
      <div className="flex flex-wrap gap-4 md:gap-6 items-center justify-center">
        {showFilters && <FilterGroup />}
        <ModeSelector />
        <DurationSelector
          onOpenCustomDuration={() => setActiveModal("custom-duration")}
          onOpenCustomWords={() => setActiveModal("custom-words")}
          onOpenQuoteSearch={() => setActiveModal("quote-search")}
          onOpenCustomText={() => setActiveModal("custom-text")}
        />
      </div>

      <CustomDurationModal
        open={activeModal === "custom-duration"}
        initialSeconds={config.time}
        onClose={() => setActiveModal(null)}
        onApply={(seconds) => updateConfig({ mode: "time", time: seconds })}
      />

      <CustomWordsModal
        open={activeModal === "custom-words"}
        initialWords={config.words}
        onClose={() => setActiveModal(null)}
        onApply={(words) => updateConfig({ mode: "words", words })}
      />

      <QuoteSearchModal
        open={activeModal === "quote-search"}
        language={config.language}
        onClose={() => setActiveModal(null)}
        onSelectQuote={(quoteId) => {
          setSpecificQuoteId(quoteId);
          updateConfig({ mode: "quote" });
        }}
      />

      <CustomTextModal
        open={activeModal === "custom-text"}
        initialSettings={customText}
        onClose={() => setActiveModal(null)}
        onApply={(nextCustom) => {
          setCustomText(nextCustom);
          resetTest();
          updateConfig({ mode: "custom" });
        }}
      />
    </>
  );
};
