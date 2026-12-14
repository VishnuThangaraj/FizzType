import { z } from "zod";
import { ColorHexSchema, DifficultySchema, ModeSchema, SafeHttpUrlSchema } from "./shared.js";

export const QuoteLengthSchema = z.union([
  z.literal(-3),
  z.literal(-2),
  z.literal(-1),
  z.literal(0),
  z.literal(1),
  z.literal(2),
  z.literal(3),
]);

export const CustomBackgroundFilterSchema = z.tuple([
  z.number().finite().min(0).max(5), // blur
  z.number().finite().min(0).max(3), // brightness
  z.number().finite().min(0).max(3), // saturate
  z.number().finite().min(0).max(1), // opacity
]);

export const ConfigSchema = z
  .object({
    // Behavior & Test
    mode: ModeSchema,
    time: z.number().int().min(0).max(36000),
    words: z.number().int().min(0).max(10000),
    quoteLength: z.array(QuoteLengthSchema).min(1).max(4),
    language: z.string().min(1).max(64),
    difficulty: DifficultySchema,
    quickRestart: z.enum(["off", "tab", "esc", "enter"]),
    repeatQuotes: z.enum(["off", "typing"]),
    resultSaving: z.boolean(),
    blindMode: z.boolean(),
    alwaysShowWordsHistory: z.boolean(),
    singleListCommandLine: z.enum(["manual", "on"]),
    minWpm: z.enum(["off", "custom"]),
    minWpmCustomSpeed: z.number().finite().min(0).max(400),
    minAcc: z.enum(["off", "custom"]),
    minAccCustom: z.number().finite().min(0).max(100),
    minBurst: z.enum(["off", "fixed", "flex"]),
    minBurstCustomSpeed: z.number().finite().min(0).max(400),
    britishEnglish: z.boolean(),
    funbox: z.array(z.string().min(1).max(40)).max(10),
    customLayoutfluid: z.array(z.string().min(1).max(32)).max(10),
    customPolyglot: z.array(z.string().min(1).max(64)).max(10),
    punctuation: z.boolean(),
    numbers: z.boolean(),
    tags: z.array(z.string().min(1).max(64)).max(15),

    // Input
    freedomMode: z.boolean(),
    strictSpace: z.boolean(),
    oppositeShiftMode: z.enum(["off", "on", "keymap"]),
    stopOnError: z.enum(["off", "word", "letter"]),
    deleteOnError: z.enum(["off", "letter", "letter_hard", "word", "word_hard"]),
    confidenceMode: z.enum(["off", "on", "max"]),
    quickEnd: z.boolean(),
    indicateTypos: z.enum(["off", "below", "replace"]),
    compositionDisplay: z.enum(["off", "below", "replace"]),
    hideExtraLetters: z.boolean(),
    lazyMode: z.boolean(),
    layout: z.string().min(1).max(40),
    codeUnindentOnBackspace: z.boolean(),

    // Sound
    soundVolume: z.number().finite().min(0).max(1),
    playSoundOnClick: z.string().min(1).max(16),
    playSoundOnError: z.string().min(1).max(16),
    playTimeWarning: z.enum(["off", "1", "3", "5", "10"]),

    // Caret
    smoothCaret: z.enum(["off", "slow", "medium", "fast"]),
    caretStyle: z.enum([
      "off",
      "default",
      "block",
      "outline",
      "underline",
      "carrot",
      "banana",
      "monkey",
    ]),
    paceCaret: z.enum(["off", "average", "pb", "tagPb", "last", "custom", "daily"]),
    paceCaretCustomSpeed: z.number().finite().min(1).max(400),
    repeatedPace: z.boolean(),
    paceCaretStyle: z.enum([
      "off",
      "default",
      "block",
      "outline",
      "underline",
      "carrot",
      "banana",
      "monkey",
    ]),

    // Appearance
    timerStyle: z.enum(["off", "bar", "text", "mini", "flash_text", "flash_mini"]),
    timerColor: z.enum(["black", "sub", "text", "main"]),
    timerOpacity: z.enum(["0.25", "0.5", "0.75", "1"]),
    liveSpeedStyle: z.enum(["off", "text", "mini"]),
    liveAccStyle: z.enum(["off", "text", "mini"]),
    liveBurstStyle: z.enum(["off", "text", "mini"]),
    highlightMode: z.enum(["off", "letter", "word", "next_word", "next_two_words", "next_three_words"]),
    typedEffect: z.enum(["none", "keep", "dots"]),
    tapeMode: z.enum(["off", "letter", "word"]),
    tapeMargin: z.number().finite().min(10).max(90),
    smoothLineScroll: z.boolean(),
    showAllLines: z.boolean(),
    alwaysShowDecimalPlaces: z.boolean(),
    typingSpeedUnit: z.enum(["wpm", "cpm", "wps", "cps", "wph"]),
    startGraphsAtZero: z.boolean(),
    maxLineWidth: z.number().finite().min(0).max(1000),
    fontSize: z.number().finite().min(0.5).max(10),
    fontFamily: z.string().min(1).max(64),
    keymapMode: z.enum(["off", "static", "react", "next"]),
    keymapLayout: z.string().min(1).max(40),
    keymapStyle: z.enum([
      "staggered",
      "alice",
      "matrix",
      "split",
      "split_matrix",
      "steno",
      "steno_matrix",
    ]),
    keymapLegendStyle: z.enum(["lowercase", "uppercase", "blank", "dynamic"]),
    keymapShowTopRow: z.enum(["always", "layout", "never"]),
    keymapSize: z.number().finite().min(0.5).max(3.5),
    accountChart: z.tuple([z.boolean(), z.boolean(), z.boolean(), z.boolean()]),

    // Theme
    theme: z.string().min(1).max(64),
    themeLight: z.string().min(1).max(64),
    themeDark: z.string().min(1).max(64),
    autoSwitchTheme: z.boolean(),
    randomTheme: z.enum(["off", "on", "fav", "light", "dark", "custom"]),
    favThemes: z.array(z.string().min(1).max(64)).max(100),
    flipTestColors: z.boolean(),
    colorfulMode: z.boolean(),
    customTheme: z.boolean(),
    customThemeColors: z.tuple([
      ColorHexSchema, // bg
      ColorHexSchema, // main
      ColorHexSchema, // caret
      ColorHexSchema, // sub
      ColorHexSchema, // subAlt
      ColorHexSchema, // text
      ColorHexSchema, // error
      ColorHexSchema, // errorExtra
      ColorHexSchema, // colorfulError
      ColorHexSchema, // colorfulErrorExtra
    ]),
    customBackground: z.union([z.literal(""), SafeHttpUrlSchema]),
    customBackgroundSize: z.enum(["cover", "contain", "max"]),
    customBackgroundFilter: CustomBackgroundFilterSchema,

    // Hide Elements
    showKeyTips: z.boolean(),
    showOutOfFocusWarning: z.boolean(),
    capsLockWarning: z.boolean(),
    showAverage: z.enum(["off", "speed", "acc", "both"]),
    showPb: z.boolean(),
  })
  .strict();

export type Config = z.infer<typeof ConfigSchema>;

export const PartialConfigSchema = ConfigSchema.partial().strict();
export type PartialConfig = z.infer<typeof PartialConfigSchema>;

export const DEFAULT_CONFIG: Config = {
  mode: "time",
  time: 15,
  words: 25,
  quoteLength: [1],
  language: "english",
  difficulty: "normal",
  quickRestart: "off",
  repeatQuotes: "off",
  resultSaving: true,
  blindMode: false,
  alwaysShowWordsHistory: false,
  singleListCommandLine: "manual",
  minWpm: "off",
  minWpmCustomSpeed: 100,
  minAcc: "off",
  minAccCustom: 90,
  minBurst: "off",
  minBurstCustomSpeed: 100,
  britishEnglish: false,
  funbox: [],
  customLayoutfluid: ["qwerty", "dvorak", "colemak"],
  customPolyglot: ["english", "spanish", "french"],
  punctuation: false,
  numbers: false,
  tags: [],

  freedomMode: false,
  strictSpace: false,
  oppositeShiftMode: "off",
  stopOnError: "off",
  deleteOnError: "off",
  confidenceMode: "off",
  quickEnd: true,
  indicateTypos: "off",
  compositionDisplay: "below",
  hideExtraLetters: false,
  lazyMode: false,
  layout: "default",
  codeUnindentOnBackspace: false,

  soundVolume: 0.5,
  playSoundOnClick: "off",
  playSoundOnError: "off",
  playTimeWarning: "off",

  smoothCaret: "medium",
  caretStyle: "default",
  paceCaret: "off",
  paceCaretCustomSpeed: 100,
  repeatedPace: true,
  paceCaretStyle: "default",

  timerStyle: "mini",
  timerColor: "main",
  timerOpacity: "1",
  liveSpeedStyle: "off",
  liveAccStyle: "off",
  liveBurstStyle: "off",
  highlightMode: "letter",
  typedEffect: "none",
  tapeMode: "off",
  tapeMargin: 50,
  smoothLineScroll: true,
  showAllLines: false,
  alwaysShowDecimalPlaces: false,
  typingSpeedUnit: "wpm",
  startGraphsAtZero: false,
  maxLineWidth: 0,
  fontSize: 1.5,
  fontFamily: "Roboto Mono",
  keymapMode: "off",
  keymapLayout: "overrideSync",
  keymapStyle: "staggered",
  keymapLegendStyle: "lowercase",
  keymapShowTopRow: "always",
  keymapSize: 1,
  accountChart: [true, true, true, true],

  theme: "serika_dark",
  themeLight: "serika",
  themeDark: "serika_dark",
  autoSwitchTheme: false,
  randomTheme: "off",
  favThemes: [],
  flipTestColors: false,
  colorfulMode: false,
  customTheme: false,
  customThemeColors: [
    "#323437",
    "#e2b714",
    "#e2b714",
    "#646669",
    "#2c2e31",
    "#d1d0c5",
    "#ca4754",
    "#7e2a33",
    "#ca4754",
    "#7e2a33",
  ],
  customBackground: "",
  customBackgroundSize: "cover",
  customBackgroundFilter: [0, 1, 1, 1],

  showKeyTips: true,
  showOutOfFocusWarning: true,
  capsLockWarning: true,
  showAverage: "off",
  showPb: true,
};
