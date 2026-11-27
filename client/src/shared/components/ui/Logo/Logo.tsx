import { useNavigate } from "react-router-dom";
import BrandIcon from "./BrandIcon";
import { useTheme } from "../../../context";
import useTyping from "../../../../modules/typing/hooks/use-typing";

interface LogoProps {
  size?: number | string;
  className?: string;
}

const Logo = ({ size, className = "" }: LogoProps) => {
  const { accent, primary, tertiary } = useTheme();
  const { isTypingStarted } = useTyping();
  const navigate = useNavigate();

  const iconColor = isTypingStarted ? primary : accent;
  const textColor = isTypingStarted ? primary : tertiary;

  return (
    <div
      className={`cursor-pointer flex items-end gap-2.5 select-none ${className}`}
      onClick={() => navigate("/")}
    >
      <BrandIcon
        size={size}
        frameColor={iconColor}
        letterColor={iconColor}
        className={`transition-colors duration-200 ${
          size !== undefined
            ? "w-auto shrink-0 self-end"
            : "h-8 w-auto shrink-0 self-end"
        }`}
      />
      <div className="relative flex items-baseline font-medium tracking-wide leading-none">
        <span
          className="text-[30px] transition-colors duration-200"
          style={{ color: textColor }}
        >
          fi
        </span>
        <span className="relative text-[30px] leading-none">
          <span
            className="absolute -top-1 left-0.5 text-[10px] leading-none font-semibold tracking-normal whitespace-nowrap transition-colors duration-200"
            style={{ color: primary }}
          >
            human see
          </span>
          <span
            className="transition-colors duration-200"
            style={{ color: textColor }}
          >
            zztype
          </span>
        </span>
      </div>
    </div>
  );
};

export default Logo;
