import { useEffect, useMemo, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { FUNBOX_LIST, type PartialConfig } from "@fizztype/shared";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faStar as faStarSolid } from "@fortawesome/free-solid-svg-icons";
import { faStar as faStarRegular } from "@fortawesome/free-regular-svg-icons";
import { useConfig, useTheme } from "../../../shared/context";
import { previewClick, previewError } from "../../../services/audio-synth";
import { QuickNav } from "../components/QuickNav";
import { SettingsSearch } from "../components/SettingsSearch";
import { SettingSection } from "../components/SettingSection";
import { SettingItem } from "../components/SettingItem";
import { CustomThemeEditor } from "../components/CustomThemeEditor";
import { ImportExportModal } from "../components/ImportExportModal";
import { ResetSettingsModal } from "../components/ResetSettingsModal";
import {
  SETTINGS_CATALOG,
  SETTINGS_GROUPS,
  filterSettingByQuery,
  isValidBackgroundUrl,
} from "../settings-catalog";

const SettingsPage = () => {
  const [searchParams] = useSearchParams();
  const { config, updateConfig, resetConfig, importConfig, exportConfig } =
    useConfig();
  const {
    themeId,
    availableThemes,
    favThemes,
    setTheme,
    previewTheme,
    toggleFavoriteTheme,
  } = useTheme();

  const [query, setQuery] = useState("");
  const [collapsedGroups, setCollapsedGroups] = useState<Record<string, boolean>>({});
  const [bgInput, setBgInput] = useState(config.customBackground);
  const [bgError, setBgError] = useState<string | null>(null);
  const [importExportMode, setImportExportMode] = useState<"import" | "export" | null>(null);
  const [resetOpen, setResetOpen] = useState(false);

  useEffect(() => {
    const scrollTo = searchParams.get("scrollTo");
    if (!scrollTo) return;
    const el =
      document.getElementById(`setting-${scrollTo}`) ??
      document.getElementById(`section-${scrollTo}`);
    el?.scrollIntoView?.({ behavior: "smooth", block: "center" });
  }, [searchParams]);

  const handleJump = (groupId: string) => {
    setCollapsedGroups((prev) => ({ ...prev, [groupId]: false }));
    document
      .getElementById(`section-${groupId}`)
      ?.scrollIntoView?.({ behavior: "smooth", block: "start" });
  };

  const handleSettingChange = (key: string, nextValue: unknown) => {
    updateConfig({ [key]: nextValue } as PartialConfig);
    if (key === "playSoundOnClick" && typeof nextValue === "string") {
      previewClick(nextValue, config.soundVolume);
    }
    if (key === "playSoundOnError" && typeof nextValue === "string") {
      previewError(nextValue, config.soundVolume);
    }
  };

  const toggleFunbox = (name: string) => {
    const exists = config.funbox.includes(name);
    const next = exists
      ? config.funbox.filter((fb) => fb !== name)
      : [...config.funbox, name];
    updateConfig({ funbox: next });
  };

  const q = query.trim().toLowerCase();
  const matchesDangerZone =
    !q ||
    ["danger zone", "import", "export", "reset", "json"].some((kw) =>
      kw.includes(q) || q.includes(kw),
    );
  const matchesThemeGrid =
    !q ||
    ["theme", "preset", "custom theme", "favorite", "colors"].some((kw) =>
      kw.includes(q) || q.includes(kw),
    );

  const visibleByGroup = useMemo(() => {
    const map = new Map<string, typeof SETTINGS_CATALOG>();
    for (const g of SETTINGS_GROUPS) {
      const items = SETTINGS_CATALOG.filter(
        (item) => item.group === g.id && filterSettingByQuery(item, query),
      );
      map.set(g.id, items);
    }
    return map;
  }, [query]);

  const anyMatch =
    Array.from(visibleByGroup.values()).some((items) => items.length > 0) ||
    matchesDangerZone ||
    matchesThemeGrid;

  const renderCustomControl = (key: string) => {
    if (key === "funbox") {
      return (
        <div className="flex flex-wrap gap-1.5 w-full md:justify-end">
          {FUNBOX_LIST.map((fb) => {
            const active = config.funbox.includes(fb.name);
            return (
              <button
                key={fb.name}
                type="button"
                title={fb.description}
                aria-pressed={active}
                onClick={() => toggleFunbox(fb.name)}
                className="px-2.5 py-1 rounded text-xs cursor-pointer transition-colors"
                style={{
                  backgroundColor: active
                    ? "var(--main-color)"
                    : "var(--sub-alt-color)",
                  color: active ? "var(--bg-color)" : "var(--text-color)",
                }}
              >
                {fb.name.replace(/_/g, " ")}
              </button>
            );
          })}
        </div>
      );
    }

    if (key === "customBackground") {
      return (
        <div className="flex flex-col gap-2 w-full">
          <div className="flex gap-2">
            <input
              type="url"
              value={bgInput}
              onChange={(e) => {
                setBgInput(e.target.value);
                setBgError(null);
              }}
              placeholder="https://example.com/wallpaper.jpg"
              aria-label="Custom background URL"
              className="flex-1 px-3 py-1.5 rounded-lg text-xs outline-none"
              style={{
                backgroundColor: "var(--sub-alt-color)",
                color: "var(--text-color)",
              }}
            />
            <button
              type="button"
              onClick={() => {
                if (!isValidBackgroundUrl(bgInput)) {
                  setBgError("Only http:// or https:// image URLs are allowed.");
                  return;
                }
                updateConfig({ customBackground: bgInput.trim() });
                setBgError(null);
              }}
              className="px-3 py-1.5 rounded-lg text-xs cursor-pointer"
              style={{
                backgroundColor: "var(--main-color)",
                color: "var(--bg-color)",
              }}
            >
              apply
            </button>
          </div>
          {bgError && (
            <span className="text-xs" style={{ color: "var(--error-color)" }}>
              {bgError}
            </span>
          )}
          <div className="flex flex-wrap gap-1.5">
            {(["cover", "contain", "max"] as const).map((sz) => (
              <button
                key={sz}
                type="button"
                onClick={() => updateConfig({ customBackgroundSize: sz })}
                className="px-2.5 py-1 rounded text-xs cursor-pointer"
                style={{
                  backgroundColor:
                    config.customBackgroundSize === sz
                      ? "var(--main-color)"
                      : "var(--sub-alt-color)",
                  color:
                    config.customBackgroundSize === sz
                      ? "var(--bg-color)"
                      : "var(--text-color)",
                }}
              >
                {sz}
              </button>
            ))}
          </div>
          <div className="grid grid-cols-2 gap-2 text-[11px]">
            {(
              [
                { idx: 0, label: "blur", min: 0, max: 5, step: 0.25 },
                { idx: 1, label: "brightness", min: 0, max: 3, step: 0.1 },
                { idx: 2, label: "saturate", min: 0, max: 3, step: 0.1 },
                { idx: 3, label: "opacity", min: 0, max: 1, step: 0.05 },
              ] as const
            ).map((item) => (
              <label key={item.label} className="flex items-center gap-2">
                <span className="w-16" style={{ color: "var(--sub-color)" }}>
                  {item.label}
                </span>
                <input
                  type="range"
                  aria-label={`Background ${item.label}`}
                  min={item.min}
                  max={item.max}
                  step={item.step}
                  value={config.customBackgroundFilter[item.idx] ?? 1}
                  onChange={(e) => {
                    const next = [...config.customBackgroundFilter] as [
                      number,
                      number,
                      number,
                      number,
                    ];
                    next[item.idx] = Number(e.target.value);
                    updateConfig({ customBackgroundFilter: next });
                  }}
                  className="flex-1 cursor-pointer accent-[var(--main-color)]"
                />
              </label>
            ))}
          </div>
        </div>
      );
    }

    return null;
  };

  return (
    <main className="w-full max-w-5xl mx-auto py-6 flex flex-col gap-6 font-mono">
      <div className="flex flex-col gap-3">
        <h1 className="text-2xl font-semibold lowercase" style={{ color: "var(--text-color)" }}>
          settings
        </h1>
        <SettingsSearch query={query} onChange={setQuery} />
        <QuickNav groups={[...SETTINGS_GROUPS]} onJump={handleJump} />
      </div>

      {!anyMatch && (
        <div
          className="py-12 text-center rounded-xl text-sm"
          style={{
            backgroundColor: "var(--sub-alt-color)",
            color: "var(--sub-color)",
          }}
        >
          no settings found
        </div>
      )}

      <div className="flex flex-col gap-8">
        {SETTINGS_GROUPS.map((group) => {
          const items = visibleByGroup.get(group.id) ?? [];
          const hasExtraContent =
            (group.id === "theme" && matchesThemeGrid) ||
            (group.id === "danger_zone" && matchesDangerZone);

          if (items.length === 0 && !hasExtraContent) {
            return null;
          }

          const collapsed = Boolean(collapsedGroups[group.id]) && q === "";

          return (
            <SettingSection
              key={group.id}
              id={group.id}
              title={group.label}
              collapsed={collapsed}
              onToggleCollapse={() =>
                setCollapsedGroups((prev) => ({
                  ...prev,
                  [group.id]: !prev[group.id],
                }))
              }
            >
              {items.map((descriptor) => (
                <SettingItem
                  key={descriptor.key}
                  descriptor={descriptor}
                  value={config[descriptor.key as keyof typeof config]}
                  onChange={handleSettingChange}
                  customControl={
                    descriptor.type === "custom"
                      ? renderCustomControl(descriptor.key)
                      : undefined
                  }
                />
              ))}

              {group.id === "theme" && matchesThemeGrid && (
                <div className="flex flex-col gap-4 pt-2">
                  <CustomThemeEditor
                    enabled={config.customTheme}
                    colors={config.customThemeColors}
                    onToggle={(enabled) => updateConfig({ customTheme: enabled })}
                    onUpdateColors={(colors) =>
                      updateConfig({ customTheme: true, customThemeColors: colors })
                    }
                  />

                  <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-2.5">
                    {availableThemes.map((t) => {
                      const active = !config.customTheme && themeId === t.id;
                      const isFav = favThemes.includes(t.id);
                      return (
                        <div
                          key={t.id}
                          onMouseEnter={() => previewTheme(t.id)}
                          onMouseLeave={() => previewTheme(null)}
                          className="rounded-lg p-2.5 flex items-center justify-between gap-2 border cursor-pointer transition-transform hover:scale-[1.01]"
                          style={{
                            backgroundColor: t.background,
                            color: t.tertiary,
                            borderColor: active ? t.accent : "transparent",
                          }}
                          onClick={() => setTheme(t.id)}
                        >
                          <div className="flex items-center gap-2 min-w-0">
                            <span
                              className="w-3 h-3 rounded-full shrink-0"
                              style={{ backgroundColor: t.accent }}
                            />
                            <span className="text-xs truncate">{t.name}</span>
                          </div>
                          <button
                            type="button"
                            aria-label={
                              isFav
                                ? `Unfavorite theme ${t.name}`
                                : `Favorite theme ${t.name}`
                            }
                            onClick={(e) => {
                              e.stopPropagation();
                              toggleFavoriteTheme(t.id);
                            }}
                            className="cursor-pointer shrink-0 text-xs"
                            style={{ color: isFav ? t.accent : t.primary }}
                          >
                            <FontAwesomeIcon
                              icon={isFav ? faStarSolid : faStarRegular}
                            />
                          </button>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

              {group.id === "danger_zone" && matchesDangerZone && (
                <div className="flex flex-wrap gap-3 pt-1">
                  <button
                    type="button"
                    onClick={() => setImportExportMode("import")}
                    className="px-4 py-2 rounded-lg text-xs cursor-pointer"
                    style={{
                      backgroundColor: "var(--sub-alt-color)",
                      color: "var(--text-color)",
                    }}
                  >
                    import settings
                  </button>
                  <button
                    type="button"
                    onClick={() => setImportExportMode("export")}
                    className="px-4 py-2 rounded-lg text-xs cursor-pointer"
                    style={{
                      backgroundColor: "var(--sub-alt-color)",
                      color: "var(--text-color)",
                    }}
                  >
                    export settings
                  </button>
                  <button
                    type="button"
                    onClick={() => setResetOpen(true)}
                    className="px-4 py-2 rounded-lg text-xs font-medium cursor-pointer"
                    style={{
                      backgroundColor: "var(--error-color)",
                      color: "var(--bg-color)",
                    }}
                  >
                    reset settings
                  </button>
                </div>
              )}
            </SettingSection>
          );
        })}
      </div>

      <ImportExportModal
        open={importExportMode !== null}
        mode={importExportMode ?? "export"}
        exportedJson={exportConfig()}
        onClose={() => setImportExportMode(null)}
        onImport={importConfig}
      />

      <ResetSettingsModal
        open={resetOpen}
        onClose={() => setResetOpen(false)}
        onConfirm={resetConfig}
      />
    </main>
  );
};

export default SettingsPage;
