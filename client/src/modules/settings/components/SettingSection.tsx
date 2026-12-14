import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faChevronDown, faChevronRight } from "@fortawesome/free-solid-svg-icons";
import type { ReactNode } from "react";

interface SettingSectionProps {
  id: string;
  title: string;
  collapsed: boolean;
  onToggleCollapse: () => void;
  children: ReactNode;
}

export const SettingSection = ({
  id,
  title,
  collapsed,
  onToggleCollapse,
  children,
}: SettingSectionProps) => {
  return (
    <section id={`section-${id}`} className="flex flex-col gap-4 pt-2">
      <button
        type="button"
        onClick={onToggleCollapse}
        aria-expanded={!collapsed}
        className="flex items-center gap-2.5 text-left cursor-pointer py-1 border-b pb-2"
        style={{
          borderColor: "var(--sub-alt-color)",
          color: "var(--sub-color)",
        }}
      >
        <FontAwesomeIcon
          icon={collapsed ? faChevronRight : faChevronDown}
          className="text-xs"
        />
        <h2 className="text-xl font-mono lowercase tracking-wide">{title}</h2>
      </button>

      {!collapsed && <div className="flex flex-col gap-5">{children}</div>}
    </section>
  );
};
