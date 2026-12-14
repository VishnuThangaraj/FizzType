import {
  FUNBOX_LIST,
  SUPPORTED_LANGUAGES,
  type Config,
  type PartialConfig,
} from "@fizztype/shared";

export interface ThemePreviewInfo {
  id: string;
  name: string;
  accent: string;
  primary: string;
  secondary: string;
  tertiary: string;
  background: string;
}

export interface CommandContextActions {
  config: Config;
  updateConfig: (patch: PartialConfig) => void;
  setTheme: (themeId: string) => void;
  previewTheme: (themeId: string | null) => void;
  availableThemes: ThemePreviewInfo[];
  navigate: (path: string) => void;
  resetTest: () => void;
  openShareModal: () => void;
}

export interface CommandItem {
  id: string;
  display: string;
  keywords?: string[];
  children?: CommandItem[];
  hover?: (ctx: CommandContextActions) => void;
  exec?: (ctx: CommandContextActions) => void;
  isActive?: (ctx: CommandContextActions) => boolean;
}

export interface FlattenedCommandItem {
  item: CommandItem;
  breadcrumb: string;
  searchLabel: string;
}

export function flattenCommands(
  items: CommandItem[],
  parentLabel = "",
): FlattenedCommandItem[] {
  const result: FlattenedCommandItem[] = [];
  for (const item of items) {
    if (item.children && item.children.length > 0) {
      const nextParent = parentLabel
        ? `${parentLabel} > ${item.display}`
        : item.display;
      result.push(...flattenCommands(item.children, nextParent));
    } else {
      const searchLabel = parentLabel
        ? `${parentLabel} > ${item.display}`
        : item.display;
      result.push({
        item,
        breadcrumb: parentLabel,
        searchLabel,
      });
    }
  }
  return result;
}

export function buildCommandTree(
  availableThemes: ThemePreviewInfo[],
): CommandItem[] {
  const modeChildren: CommandItem[] = (
    ["time", "words", "quote", "zen", "custom"] as const
  ).map((mode) => ({
    id: `mode:${mode}`,
    display: mode,
    keywords: ["mode", mode],
    isActive: (ctx) => ctx.config.mode === mode,
    exec: (ctx) => {
      ctx.updateConfig({ mode });
      ctx.navigate("/");
    },
  }));

  const timeChildren: CommandItem[] = [15, 30, 60, 120].map((seconds) => ({
    id: `time:${seconds}`,
    display: `${seconds}`,
    keywords: ["time", "duration", String(seconds), `${seconds}s`],
    isActive: (ctx) => ctx.config.mode === "time" && ctx.config.time === seconds,
    exec: (ctx) => {
      ctx.updateConfig({ mode: "time", time: seconds });
      ctx.navigate("/");
    },
  }));

  const wordsChildren: CommandItem[] = [10, 25, 50, 100].map((count) => ({
    id: `words:${count}`,
    display: `${count}`,
    keywords: ["words", "count", String(count)],
    isActive: (ctx) => ctx.config.mode === "words" && ctx.config.words === count,
    exec: (ctx) => {
      ctx.updateConfig({ mode: "words", words: count });
      ctx.navigate("/");
    },
  }));

  const quoteChildren: CommandItem[] = [
    { id: "quote:all", label: "all", lengths: [0, 1, 2, 3] },
    { id: "quote:short", label: "short", lengths: [0] },
    { id: "quote:medium", label: "medium", lengths: [1] },
    { id: "quote:long", label: "long", lengths: [2] },
    { id: "quote:thicc", label: "thicc", lengths: [3] },
  ].map((group) => ({
    id: group.id,
    display: group.label,
    keywords: ["quote", group.label],
    exec: (ctx) => {
      ctx.updateConfig({
        mode: "quote",
        quoteLength: group.lengths as Config["quoteLength"],
      });
      ctx.navigate("/");
    },
  }));

  const languageChildren: CommandItem[] = SUPPORTED_LANGUAGES.map((lang) => ({
    id: `lang:${lang.id}`,
    display: lang.displayName,
    keywords: ["language", lang.id, lang.displayName],
    isActive: (ctx) => ctx.config.language === lang.id,
    exec: (ctx) => ctx.updateConfig({ language: lang.id }),
  }));

  const difficultyChildren: CommandItem[] = (
    ["normal", "expert", "master"] as const
  ).map((diff) => ({
    id: `difficulty:${diff}`,
    display: diff,
    keywords: ["difficulty", diff],
    isActive: (ctx) => ctx.config.difficulty === diff,
    exec: (ctx) => ctx.updateConfig({ difficulty: diff }),
  }));

  const caretChildren: CommandItem[] = (
    [
      "off",
      "default",
      "block",
      "outline",
      "underline",
      "carrot",
      "banana",
      "monkey",
    ] as const
  ).map((style) => ({
    id: `caret:${style}`,
    display: style,
    keywords: ["caret", "style", style],
    isActive: (ctx) => ctx.config.caretStyle === style,
    exec: (ctx) => ctx.updateConfig({ caretStyle: style }),
  }));

  const smoothCaretChildren: CommandItem[] = (
    ["off", "slow", "medium", "fast"] as const
  ).map((speed) => ({
    id: `smoothCaret:${speed}`,
    display: speed,
    keywords: ["smooth", "caret", speed],
    isActive: (ctx) => ctx.config.smoothCaret === speed,
    exec: (ctx) => ctx.updateConfig({ smoothCaret: speed }),
  }));

  const paceCaretChildren: CommandItem[] = (
    ["off", "average", "pb", "last", "daily", "custom"] as const
  ).map((pace) => ({
    id: `paceCaret:${pace}`,
    display: pace,
    keywords: ["pace", "caret", pace],
    isActive: (ctx) => ctx.config.paceCaret === pace,
    exec: (ctx) => ctx.updateConfig({ paceCaret: pace }),
  }));

  const timerStyleChildren: CommandItem[] = (
    ["off", "bar", "text", "mini", "flash_text", "flash_mini"] as const
  ).map((style) => ({
    id: `timerStyle:${style}`,
    display: style,
    keywords: ["timer", "style", style],
    isActive: (ctx) => ctx.config.timerStyle === style,
    exec: (ctx) => ctx.updateConfig({ timerStyle: style }),
  }));

  const funboxChildren: CommandItem[] = [
    {
      id: "funbox:clear",
      display: "none (clear all)",
      keywords: ["funbox", "clear", "none", "off"],
      isActive: (ctx) => ctx.config.funbox.length === 0,
      exec: (ctx) => ctx.updateConfig({ funbox: [] }),
    },
    ...FUNBOX_LIST.map((fb) => ({
      id: `funbox:${fb.name}`,
      display: fb.name,
      keywords: ["funbox", fb.name, fb.description],
      isActive: (ctx: CommandContextActions) =>
        ctx.config.funbox.includes(fb.name),
      exec: (ctx: CommandContextActions) => {
        const active = ctx.config.funbox.includes(fb.name);
        const next = active
          ? ctx.config.funbox.filter((name) => name !== fb.name)
          : [...ctx.config.funbox, fb.name];
        ctx.updateConfig({ funbox: next });
      },
    })),
  ];

  const themeChildren: CommandItem[] = availableThemes.map((t) => ({
    id: `theme:${t.id}`,
    display: t.name,
    keywords: ["theme", t.id, t.name],
    hover: (ctx) => ctx.previewTheme(t.id),
    exec: (ctx) => ctx.setTheme(t.id),
  }));

  return [
    {
      id: "group:theme",
      display: "Theme",
      children: themeChildren,
    },
    {
      id: "group:mode",
      display: "Mode",
      children: modeChildren,
    },
    {
      id: "group:time",
      display: "Time",
      children: timeChildren,
    },
    {
      id: "group:words",
      display: "Words",
      children: wordsChildren,
    },
    {
      id: "group:quote",
      display: "Quote length",
      children: quoteChildren,
    },
    {
      id: "group:language",
      display: "Language",
      children: languageChildren,
    },
    {
      id: "group:difficulty",
      display: "Difficulty",
      children: difficultyChildren,
    },
    {
      id: "group:funbox",
      display: "Funbox",
      children: funboxChildren,
    },
    {
      id: "group:caret",
      display: "Caret style",
      children: caretChildren,
    },
    {
      id: "group:smoothCaret",
      display: "Smooth caret",
      children: smoothCaretChildren,
    },
    {
      id: "group:paceCaret",
      display: "Pace caret",
      children: paceCaretChildren,
    },
    {
      id: "group:timerStyle",
      display: "Timer style",
      children: timerStyleChildren,
    },
    {
      id: "toggle:punctuation",
      display: "Toggle punctuation",
      keywords: ["punctuation", "symbols"],
      isActive: (ctx) => ctx.config.punctuation,
      exec: (ctx) =>
        ctx.updateConfig({ punctuation: !ctx.config.punctuation }),
    },
    {
      id: "toggle:numbers",
      display: "Toggle numbers",
      keywords: ["numbers", "digits"],
      isActive: (ctx) => ctx.config.numbers,
      exec: (ctx) => ctx.updateConfig({ numbers: !ctx.config.numbers }),
    },
    {
      id: "toggle:blindMode",
      display: "Toggle blind mode",
      keywords: ["blind", "mode"],
      isActive: (ctx) => ctx.config.blindMode,
      exec: (ctx) => ctx.updateConfig({ blindMode: !ctx.config.blindMode }),
    },
    {
      id: "toggle:tapeMode",
      display: "Cycle tape mode",
      keywords: ["tape", "scroll"],
      exec: (ctx) => {
        const order = ["off", "letter", "word"] as const;
        const idx = order.indexOf(ctx.config.tapeMode);
        ctx.updateConfig({ tapeMode: order[(idx + 1) % order.length]! });
      },
    },
    {
      id: "toggle:quickRestart",
      display: "Cycle quick restart",
      keywords: ["quick", "restart", "tab", "esc", "enter"],
      exec: (ctx) => {
        const order = ["off", "tab", "esc", "enter"] as const;
        const idx = order.indexOf(ctx.config.quickRestart);
        ctx.updateConfig({ quickRestart: order[(idx + 1) % order.length]! });
      },
    },
    {
      id: "toggle:singleListCommandLine",
      display: "Toggle single list command line",
      keywords: ["command", "line", "single", "list"],
      isActive: (ctx) => ctx.config.singleListCommandLine === "on",
      exec: (ctx) =>
        ctx.updateConfig({
          singleListCommandLine:
            ctx.config.singleListCommandLine === "on" ? "manual" : "on",
        }),
    },
    {
      id: "action:restart",
      display: "Restart test",
      keywords: ["restart", "reset", "new"],
      exec: (ctx) => {
        ctx.resetTest();
        ctx.navigate("/");
      },
    },
    {
      id: "action:shareSettings",
      display: "Share test settings",
      keywords: ["share", "url", "link", "settings"],
      exec: (ctx) => ctx.openShareModal(),
    },
    {
      id: "nav:test",
      display: "Go to Test",
      keywords: ["home", "test", "typing", "/"],
      exec: (ctx) => ctx.navigate("/"),
    },
    {
      id: "nav:settings",
      display: "Go to Settings",
      keywords: ["settings", "config", "/settings"],
      exec: (ctx) => ctx.navigate("/settings"),
    },
    {
      id: "nav:leaderboards",
      display: "Go to Leaderboards",
      keywords: ["leaderboards", "ranks", "/leaderboards"],
      exec: (ctx) => ctx.navigate("/leaderboards"),
    },
    {
      id: "nav:about",
      display: "Go to About",
      keywords: ["about", "/about"],
      exec: (ctx) => ctx.navigate("/about"),
    },
    {
      id: "nav:account",
      display: "Go to Account",
      keywords: ["account", "profile", "/account"],
      exec: (ctx) => ctx.navigate("/account"),
    },
  ];
}
