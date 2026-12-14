import useTyping from "../hooks/use-typing";
import CapsLockDetector from "../components/CapsLockDetector";
import LanguageSelector from "../components/LanguageSelector";
import { TestConfigBar } from "../components/TestConfigBar";
import TypingScreen from "../components/TypingScreen";
import TypingResult from "./TypingResult";

const Typing = () => {
  const { isTypingStarted, isTestCompleted, resultData, resetTest } =
    useTyping();

  if (isTestCompleted && resultData) {
    return <TypingResult result={resultData} onRestart={resetTest} />;
  }

  return (
    <div className="relative flex-1 flex flex-col">
      <div
        className={`flex items-center justify-center pt-8 pb-4 transition-opacity duration-200 ${
          isTypingStarted ? "opacity-0 pointer-events-none" : "opacity-100"
        }`}
      >
        <TestConfigBar />
      </div>

      <div className="flex-1 flex flex-col items-center justify-center gap-4 pb-40">
        <div
          className={`flex flex-col items-center gap-4 transition-opacity duration-200 ${
            isTypingStarted ? "opacity-0 pointer-events-none" : "opacity-100"
          }`}
        >
          <CapsLockDetector />
          <LanguageSelector />
        </div>
        <TypingScreen />
      </div>
    </div>
  );
};

export default Typing;
