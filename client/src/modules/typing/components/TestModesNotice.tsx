import type { Difficulty } from "@fizztype/shared";

interface TestModesNoticeProps {
  difficulty: Difficulty;
  blindMode: boolean;
  funbox: string[];
  minWpm: "off" | "custom";
  minWpmCustomSpeed: number;
  minAcc: "off" | "custom";
  minAccCustom: number;
  quoteSource?: string;
}

export function TestModesNotice({
  difficulty,
  blindMode,
  funbox,
  minWpm,
  minWpmCustomSpeed,
  minAcc,
  minAccCustom,
  quoteSource,
}: TestModesNoticeProps) {
  const tags: string[] = [];
  if (difficulty !== "normal") tags.push(difficulty);
  if (blindMode) tags.push("blind");
  if (minWpm === "custom") tags.push(`min ${minWpmCustomSpeed} wpm`);
  if (minAcc === "custom") tags.push(`min ${minAccCustom}% acc`);
  for (const fb of funbox) tags.push(`funbox: ${fb}`);

  if (tags.length === 0 && !quoteSource) return null;

  return (
    <div className="flex flex-wrap items-center justify-center gap-2 text-xs font-mono select-none">
      {tags.map((tag) => (
        <span
          key={tag}
          className="px-2 py-0.5 rounded"
          style={{
            backgroundColor: "var(--sub-alt-color)",
            color: "var(--sub-color)",
          }}
        >
          {tag}
        </span>
      ))}
      {quoteSource && (
        <span className="opacity-70 italic" style={{ color: "var(--sub-color)" }}>
          {quoteSource}
        </span>
      )}
    </div>
  );
}
