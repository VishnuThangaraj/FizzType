interface CompositionDisplayProps {
  text: string;
  mode: "off" | "below" | "replace";
}

export function CompositionDisplay({ text, mode }: CompositionDisplayProps) {
  if (mode === "off" || !text) return null;

  return (
    <div
      data-testid="composition-display"
      className="px-3 py-1 rounded text-lg font-mono border inline-flex items-center gap-1"
      style={{
        backgroundColor: "var(--sub-alt-color)",
        borderColor: "var(--main-color)",
        color: "var(--text-color)",
      }}
    >
      <span className="opacity-60 text-xs uppercase mr-1">ime</span>
      <span>{text}</span>
    </div>
  );
}
