import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import {
  DEFAULT_CONFIG,
  PartialConfigSchema,
  type Config,
  type PartialConfig,
} from "@fizztype/shared";

const CONFIG_STORAGE_KEY = "fizztype_config";

export interface ImportConfigResult {
  ok: boolean;
  config?: Config;
  error?: string;
}

export interface ConfigContextValue {
  config: Config;
  setConfig: (next: Config | ((prev: Config) => Config)) => void;
  updateConfig: (patch: PartialConfig) => void;
  resetConfig: () => void;
  importConfig: (jsonString: string) => ImportConfigResult;
  exportConfig: () => string;
}

const ConfigContext = createContext<ConfigContextValue | null>(null);

function loadInitialConfig(): Config {
  if (typeof window === "undefined" || typeof localStorage === "undefined") {
    return DEFAULT_CONFIG;
  }

  try {
    const raw = localStorage.getItem(CONFIG_STORAGE_KEY);
    if (!raw) return DEFAULT_CONFIG;
    const parsed: unknown = JSON.parse(raw);
    if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
      console.warn("[ConfigProvider] Ignoring non-object stored config");
      return DEFAULT_CONFIG;
    }

    const validated = PartialConfigSchema.safeParse(parsed);
    if (!validated.success) {
      console.warn(
        "[ConfigProvider] Stored config validation failed, using defaults",
        validated.error.issues[0]?.message,
      );
      return DEFAULT_CONFIG;
    }

    return {
      ...DEFAULT_CONFIG,
      ...validated.data,
    };
  } catch (err) {
    console.warn("[ConfigProvider] Failed to parse stored config", err);
    return DEFAULT_CONFIG;
  }
}

function saveConfigToStorage(next: Config): void {
  if (typeof localStorage === "undefined") return;
  try {
    localStorage.setItem(CONFIG_STORAGE_KEY, JSON.stringify(next));
  } catch {
    // ignore storage quota errors
  }
}

export const ConfigProvider = ({ children }: { children: ReactNode }) => {
  const parent = useContext(ConfigContext);
  if (parent) {
    return <>{children}</>;
  }
  return <ConfigProviderInner>{children}</ConfigProviderInner>;
};

const ConfigProviderInner = ({ children }: { children: ReactNode }) => {
  const [config, setConfigState] = useState<Config>(loadInitialConfig);

  const setConfig = useCallback<ConfigContextValue["setConfig"]>((updater) => {
    setConfigState((prev) => {
      const candidate = typeof updater === "function" ? updater(prev) : updater;
      saveConfigToStorage(candidate);
      return candidate;
    });
  }, []);

  const updateConfig = useCallback(
    (patch: PartialConfig) => {
      const validated = PartialConfigSchema.safeParse(patch);
      if (!validated.success) {
        console.warn(
          "[ConfigProvider] Rejected invalid config patch",
          validated.error.issues[0]?.message,
        );
        return;
      }
      setConfig((prev) => ({
        ...prev,
        ...validated.data,
      }));
    },
    [setConfig],
  );

  const resetConfig = useCallback(() => {
    setConfig(DEFAULT_CONFIG);
  }, [setConfig]);

  const importConfig = useCallback(
    (jsonString: string): ImportConfigResult => {
      let parsed: unknown;
      try {
        parsed = JSON.parse(jsonString);
      } catch {
        return { ok: false, error: "Invalid JSON syntax." };
      }

      if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
        return { ok: false, error: "Config JSON must be an object." };
      }

      const validated = PartialConfigSchema.safeParse(parsed);
      if (!validated.success) {
        const firstIssue = validated.error.issues[0];
        const path = firstIssue?.path.join(".") || "config";
        return {
          ok: false,
          error: `Invalid setting "${path}": ${firstIssue?.message ?? "validation failed"}`,
        };
      }

      const next: Config = {
        ...DEFAULT_CONFIG,
        ...validated.data,
      };
      setConfig(next);
      return { ok: true, config: next };
    },
    [setConfig],
  );

  const exportConfig = useCallback(
    () => JSON.stringify(config, null, 2),
    [config],
  );

  const value = useMemo<ConfigContextValue>(
    () => ({
      config,
      setConfig,
      updateConfig,
      resetConfig,
      importConfig,
      exportConfig,
    }),
    [config, setConfig, updateConfig, resetConfig, importConfig, exportConfig],
  );

  return (
    <ConfigContext.Provider value={value}>{children}</ConfigContext.Provider>
  );
};

// eslint-disable-next-line react-refresh/only-export-components
export function useConfig(): ConfigContextValue {
  const ctx = useContext(ConfigContext);
  if (!ctx) {
    throw new Error("useConfig must be used inside ConfigProvider");
  }
  return ctx;
}
