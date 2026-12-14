import { memo, type ReactNode } from "react";

export interface SettingOption {
  value: string;
  label: string;
}

export interface SettingDescriptor {
  key: string;
  group: string;
  title: string;
  description: string;
  keywords?: string[];
  type: "boolean" | "enum" | "select" | "number" | "custom";
  options?: SettingOption[];
  min?: number;
  max?: number;
  step?: number;
  suffix?: string;
}

interface SettingItemProps {
  descriptor: SettingDescriptor;
  value: unknown;
  onChange: (key: string, nextValue: unknown) => void;
  customControl?: ReactNode;
}

export const SettingItem = memo(function SettingItem({
  descriptor,
  value,
  onChange,
  customControl,
}: SettingItemProps) {
  return (
    <div
      id={`setting-${descriptor.key}`}
      data-setting-key={descriptor.key}
      className="grid grid-cols-1 md:grid-cols-[1fr_minmax(260px,360px)] gap-4 items-center font-mono"
    >
      <div className="flex flex-col gap-1">
        <div
          className="text-sm font-medium lowercase"
          style={{ color: "var(--text-color)" }}
        >
          {descriptor.title}
        </div>
        <p className="text-xs leading-relaxed" style={{ color: "var(--sub-color)" }}>
          {descriptor.description}
        </p>
      </div>

      <div className="flex flex-wrap items-center gap-2 md:justify-end">
        {descriptor.type === "boolean" && (
          <div className="grid grid-cols-2 gap-2 w-full">
            {[false, true].map((flag) => {
              const active = Boolean(value) === flag;
              return (
                <button
                  key={String(flag)}
                  type="button"
                  aria-pressed={active}
                  onClick={() => onChange(descriptor.key, flag)}
                  className="py-1.5 px-3 rounded-lg text-xs cursor-pointer transition-colors"
                  style={{
                    backgroundColor: active
                      ? "var(--main-color)"
                      : "var(--sub-alt-color)",
                    color: active ? "var(--bg-color)" : "var(--text-color)",
                  }}
                >
                  {flag ? "on" : "off"}
                </button>
              );
            })}
          </div>
        )}

        {descriptor.type === "enum" && descriptor.options && (
          <div className="flex flex-wrap gap-1.5 w-full md:justify-end">
            {descriptor.options.map((opt) => {
              const active = String(value) === opt.value;
              return (
                <button
                  key={opt.value}
                  type="button"
                  aria-pressed={active}
                  onClick={() => onChange(descriptor.key, opt.value)}
                  className="py-1.5 px-3 rounded-lg text-xs cursor-pointer transition-colors"
                  style={{
                    backgroundColor: active
                      ? "var(--main-color)"
                      : "var(--sub-alt-color)",
                    color: active ? "var(--bg-color)" : "var(--text-color)",
                  }}
                >
                  {opt.label}
                </button>
              );
            })}
          </div>
        )}

        {descriptor.type === "select" && descriptor.options && (
          <select
            aria-label={descriptor.title}
            value={String(value)}
            onChange={(e) => onChange(descriptor.key, e.target.value)}
            className="w-full py-2 px-3 rounded-lg text-xs outline-none cursor-pointer"
            style={{
              backgroundColor: "var(--sub-alt-color)",
              color: "var(--text-color)",
            }}
          >
            {descriptor.options.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>
        )}

        {descriptor.type === "number" && (
          <div className="flex items-center gap-3 w-full">
            <input
              type="range"
              aria-label={`${descriptor.title} slider`}
              min={descriptor.min ?? 0}
              max={descriptor.max ?? 100}
              step={descriptor.step ?? 1}
              value={Number(value) || 0}
              onChange={(e) => onChange(descriptor.key, Number(e.target.value))}
              className="flex-1 cursor-pointer accent-[var(--main-color)]"
            />
            <input
              type="number"
              aria-label={descriptor.title}
              min={descriptor.min ?? 0}
              max={descriptor.max ?? 100}
              step={descriptor.step ?? 1}
              value={Number(value) || 0}
              onChange={(e) => {
                const raw = Number(e.target.value);
                if (!Number.isFinite(raw)) return;
                const clamped = Math.max(
                  descriptor.min ?? 0,
                  Math.min(descriptor.max ?? 100, raw),
                );
                onChange(descriptor.key, clamped);
              }}
              className="w-20 py-1.5 px-2 rounded-lg text-xs text-right outline-none"
              style={{
                backgroundColor: "var(--sub-alt-color)",
                color: "var(--text-color)",
              }}
            />
            {descriptor.suffix && (
              <span className="text-xs" style={{ color: "var(--sub-color)" }}>
                {descriptor.suffix}
              </span>
            )}
          </div>
        )}

        {descriptor.type === "custom" && customControl}
      </div>
    </div>
  );
});
