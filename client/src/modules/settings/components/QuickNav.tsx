export interface QuickNavGroup {
  id: string;
  label: string;
}

interface QuickNavProps {
  groups: QuickNavGroup[];
  onJump: (groupId: string) => void;
}

export const QuickNav = ({ groups, onJump }: QuickNavProps) => {
  return (
    <nav
      aria-label="Settings quick navigation"
      className="flex flex-wrap items-center gap-2 py-2 px-3 rounded-xl font-mono text-xs"
      style={{ backgroundColor: "var(--sub-alt-color)" }}
    >
      {groups.map((g) => (
        <button
          key={g.id}
          type="button"
          onClick={() => onJump(g.id)}
          className="px-3 py-1.5 rounded-lg cursor-pointer transition-colors hover:opacity-90 lowercase"
          style={{ color: "var(--sub-color)" }}
        >
          {g.label}
        </button>
      ))}
    </nav>
  );
};
