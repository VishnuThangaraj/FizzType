import { forwardRef } from "react";
import { Caret, type CaretStyleType } from "./Caret";

interface PaceCaretProps {
  visible: boolean;
  styleType: CaretStyleType;
}

export const PaceCaret = forwardRef<HTMLDivElement, PaceCaretProps>(
  function PaceCaret({ visible, styleType }, ref) {
    if (!visible || styleType === "off") return null;

    return (
      <div className="opacity-45">
        <Caret
          ref={ref}
          visible={visible}
          isTyping={true}
          styleType={styleType}
          smoothSpeed="fast"
          color="var(--sub-color)"
          testId="pace-caret"
        />
      </div>
    );
  },
);
