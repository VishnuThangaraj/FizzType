import { z } from "zod";
import { DifficultySchema, ModeSchema, QuoteLengthConfigSchema } from "./shared.js";

export const ColorHexValueSchema = z
  .string()
  .regex(/^#([\da-f]{3}){1,2}$/i, "Must be a valid 3 or 6 digit hex color");
export type ColorHexValue = z.infer<typeof ColorHexValueSchema>;

export const SmoothCaretSchema = z.enum(["off", "slow", "medium", "fast"]);
export type SmoothCaret = z.infer<typeof SmoothCaretSchema>;

export const QuickRestartSchema = z.enum(["off", "esc", "tab", "enter"]);
export type QuickRestart = z.infer<typeof QuickRestartSchema>;

export const CaretStyleSchema = z.enum([
  "off",
  "default",
  "block",
  "outline",
  "underline",
  "carrot",
  "banana",
  "monkey",
]);
export type CaretStyle = z.infer<typeof CaretStyleSchema>;

export const ConfidenceModeSchema = z.enum(["off", "on", "max"]);
export type ConfidenceMode = z.infer<typeof ConfidenceModeSchema>;

export const IndicateTyposSchema = z.enum(["off", "below", "replace", "both"]);
export type IndicateTypos = z.infer<typeof IndicateTyposSchema>;

export const CompositionDisplaySchema = z.enum(["off", "below", "replace"]);
export type CompositionDisplay = z.infer<typeof CompositionDisplaySchema>;

export const TimerStyleSchema = z.enum([
  "off",
  "bar",
  "text",
  "mini",
  "flash_text",
  "flash_mini",
]);
export type TimerStyle = z.infer<typeof TimerStyleSchema>;

export const LiveSpeedAccBurstStyleSchema = z.enum(["off", "text", "mini"]);
export type LiveSpeedAccBurstStyle = z.infer<
  typeof LiveSpeedAccBurstStyleSchema
>;

export const RandomThemeSchema = z.enum([
  "off",
  "on",
  "fav",
  "light",
  "dark",
  "custom",
  "auto",
]);
export type RandomTheme = z.infer<typeof RandomThemeSchema>;

export const TimerColorSchema = z.enum(["black", "sub", "text", "main"]);
export type TimerColor = z.infer<typeof TimerColorSchema>;

export const TimerOpacitySchema = z.enum(["0.25", "0.5", "0.75", "1"]);
export type TimerOpacity = z.infer<typeof TimerOpacitySchema>;

export const StopOnErrorSchema = z.enum(["off", "word", "letter"]);
export type StopOnError = z.infer<typeof StopOnErrorSchema>;

export const DeleteOnErrorSchema = z.enum([
  "off",
  "letter",
  "letter_hard",
  "word",
  "word_hard",
]);
export type DeleteOnError = z.infer<typeof DeleteOnErrorSchema>;

export const KeymapModeSchema = z.enum([
  "off",
  "static",
  "react",
  "live",
  "next",
]);
export type KeymapMode = z.infer<typeof KeymapModeSchema>;

export const KeymapStyleSchema = z.enum([
  "staggered",
  "alice",
  "matrix",
  "split",
  "split_matrix",
  "steno",
  "steno_matrix",
]);
export type KeymapStyle = z.infer<typeof KeymapStyleSchema>;

export const KeymapLegendStyleSchema = z.enum([
  "lowercase",
  "uppercase",
  "blank",
  "dynamic",
]);
export type KeymapLegendStyle = z.infer<typeof KeymapLegendStyleSchema>;

export const KeymapKeysSchema = z.enum([
  "minimal",
  "minimal_numrow",
  "full",
]);
export type KeymapKeys = z.infer<typeof KeymapKeysSchema>;

export const SingleListCommandLineSchema = z.enum(["manual", "on"]);
export type SingleListCommandLine = z.infer<typeof SingleListCommandLineSchema>;

export const PlaySoundOnErrorSchema = z.enum(["off", "1", "2", "3", "4"]);
export type PlaySoundOnError = z.infer<typeof PlaySoundOnErrorSchema>;

export const PlaySoundOnClickSchema = z.enum([
  "off",
  "1", "2", "3", "4", "5", "6", "7", "8", "9", "10",
  "11", "12", "13", "14", "15", "16", "17", "18", "19", "20",
  "21", "22", "23", "24", "25", "26",
]);
export type PlaySoundOnClick = z.infer<typeof PlaySoundOnClickSchema>;

export const PlayTimeWarningSchema = z.enum(["off", "1", "3", "5", "10"]);
export type PlayTimeWarning = z.infer<typeof PlayTimeWarningSchema>;

export const PaceCaretSchema = z.enum([
  "off",
  "average",
  "pb",
  "tagPb",
  "last",
  "custom",
  "daily",
]);
export type PaceCaret = z.infer<typeof PaceCaretSchema>;

export const HighlightModeSchema = z.enum([
  "off",
  "letter",
  "word",
  "next_word",
  "next_two_words",
  "next_three_words",
]);
export type HighlightMode = z.infer<typeof HighlightModeSchema>;

export const TypedEffectSchema = z.enum(["keep", "hide", "fade", "dots"]);
export type TypedEffect = z.infer<typeof TypedEffectSchema>;

export const TapeModeSchema = z.enum(["off", "letter", "word"]);
export type TapeMode = z.infer<typeof TapeModeSchema>;

export const TypingSpeedUnitSchema = z.enum([
  "wpm",
  "cpm",
  "wps",
  "cps",
  "wph",
]);
export type TypingSpeedUnit = z.infer<typeof TypingSpeedUnitSchema>;

export const RepeatQuotesSchema = z.enum(["off", "typing"]);
export type RepeatQuotes = z.infer<typeof RepeatQuotesSchema>;

export const OppositeShiftModeSchema = z.enum(["off", "on", "keymap"]);
export type OppositeShiftMode = z.infer<typeof OppositeShiftModeSchema>;

export const CustomBackgroundSizeSchema = z.enum(["cover", "contain", "max"]);
export type CustomBackgroundSize = z.infer<typeof CustomBackgroundSizeSchema>;

export const CustomBackgroundFilterSchema = z.tuple([
  z.number().min(0).max(50),
  z.number().min(0).max(2),
  z.number().min(0).max(2),
  z.number().min(0).max(1),
]);
export type CustomBackgroundFilter = z.infer<typeof CustomBackgroundFilterSchema>;

export const CustomBackgroundSchema = z.union([
  z.literal(""),
  z
    .string()
    .url("Must be a valid URL")
    .regex(/^https?:\/\//i, "Only http and https URLs are allowed")
    .regex(/^[^`'"]*$/, "May not contain quotes")
    .regex(/\.(png|gif|jpe?g|webp)(\?.*)?$/i, "Unsupported image extension")
    .max(2048),
]);
export type CustomBackground = z.infer<typeof CustomBackgroundSchema>;

export const CustomThemeColorsSchema = z.tuple([
  ColorHexValueSchema,
  ColorHexValueSchema,
  ColorHexValueSchema,
  ColorHexValueSchema,
  ColorHexValueSchema,
  ColorHexValueSchema,
  ColorHexValueSchema,
  ColorHexValueSchema,
  ColorHexValueSchema,
  ColorHexValueSchema,
]);
export type CustomThemeColors = z.infer<typeof CustomThemeColorsSchema>;

export const FunboxNameSchema = z.enum([
  "58008",
  "mirror",
  "upside_down",
  "nausea",
  "round_round_baby",
  "simon_says",
  "choo_choo",
  "arrows",
  "rAnDoMcAsE",
  "sPoNgEcAsE",
  "capitals",
  "layout_mirror",
  "layoutfluid",
  "earthquake",
  "space_balls",
  "gibberish",
  "ascii",
  "specials",
  "plus_zero",
  "plus_one",
  "plus_two",
  "plus_three",
  "read_ahead_easy",
  "read_ahead",
  "read_ahead_hard",
  "memory",
  "nospace",
  "poetry",
  "wikipedia",
  "weakspot",
  "pseudolang",
  "IPv4",
  "IPv6",
  "binary",
  "hexadecimal",
  "zipf",
  "morse",
  "crt",
  "backwards",
  "ddoouubblleedd",
  "instant_messaging",
  "underscore_spaces",
  "ALL_CAPS",
  "polyglot",
  "rot13",
  "no_quit",
]);
export type FunboxName = z.infer<typeof FunboxNameSchema>;

export const LayoutNameSchema = z.enum([
  "qwerty",
  "dvorak",
  "colemak",
  "colemak_dh",
  "workman",
  "azerty",
  "qwertz",
  "norman",
  "halmak",
]);
export type LayoutName = z.infer<typeof LayoutNameSchema>;

export const ShowAverageSchema = z.enum(["off", "speed", "acc", "both"]);
export type ShowAverage = z.infer<typeof ShowAverageSchema>;

export const AccountChartSchema = z.tuple([
  z.enum(["on", "off"]),
  z.enum(["on", "off"]),
  z.enum(["on", "off"]),
  z.enum(["on", "off"]),
]);
export type AccountChart = z.infer<typeof AccountChartSchema>;

export const ConfigSchema = z
  .object({
    // test
    punctuation: z.boolean(),
    numbers: z.boolean(),
    words: z.number().int().min(0).max(5000),
    time: z.number().int().min(0).max(86400),
    mode: ModeSchema,
    quoteLength: QuoteLengthConfigSchema,
    language: z.string().min(1).max(64),
    burstHeatmap: z.boolean(),

    // behavior
    difficulty: DifficultySchema,
    quickRestart: QuickRestartSchema,
    repeatQuotes: RepeatQuotesSchema,
    resultSaving: z.boolean(),
    blindMode: z.boolean(),
    alwaysShowWordsHistory: z.boolean(),
    singleListCommandLine: SingleListCommandLineSchema,
    minWpm: z.enum(["off", "custom"]),
    minWpmCustomSpeed: z.number().min(0).max(500),
    minAcc: z.enum(["off", "custom"]),
    minAccCustom: z.number().min(0).max(100),
    minBurst: z.enum(["off", "fixed", "flex"]),
    minBurstCustomSpeed: z.number().min(0).max(500),
    britishEnglish: z.boolean(),
    funbox: z.array(FunboxNameSchema).max(15),
    customLayoutfluid: z.array(LayoutNameSchema).min(2).max(15),
    customPolyglot: z.array(z.string().min(1)).min(2).max(15),

    // input
    freedomMode: z.boolean(),
    strictSpace: z.boolean(),
    oppositeShiftMode: OppositeShiftModeSchema,
    stopOnError: StopOnErrorSchema,
    deleteOnError: DeleteOnErrorSchema,
    confidenceMode: ConfidenceModeSchema,
    quickEnd: z.boolean(),
    indicateTypos: IndicateTyposSchema,
    compositionDisplay: CompositionDisplaySchema,
    hideExtraLetters: z.boolean(),
    lazyMode: z.boolean(),
    layout: z.literal("default").or(LayoutNameSchema),
    codeUnindentOnBackspace: z.boolean(),

    // sound
    soundVolume: z.number().min(0).max(1),
    playSoundOnClick: PlaySoundOnClickSchema,
    playSoundOnError: PlaySoundOnErrorSchema,
    playTimeWarning: PlayTimeWarningSchema,

    // caret
    smoothCaret: SmoothCaretSchema,
    caretStyle: CaretStyleSchema,
    paceCaret: PaceCaretSchema,
    paceCaretCustomSpeed: z.number().min(0).max(500),
    paceCaretStyle: CaretStyleSchema,
    repeatedPace: z.boolean(),

    // appearance
    timerStyle: TimerStyleSchema,
    liveSpeedStyle: LiveSpeedAccBurstStyleSchema,
    liveAccStyle: LiveSpeedAccBurstStyleSchema,
    liveBurstStyle: LiveSpeedAccBurstStyleSchema,
    timerColor: TimerColorSchema,
    timerOpacity: TimerOpacitySchema,
    highlightMode: HighlightModeSchema,
    typedEffect: TypedEffectSchema,
    tapeMode: TapeModeSchema,
    tapeMargin: z.number().min(10).max(90),
    smoothLineScroll: z.boolean(),
    showAllLines: z.boolean(),
    alwaysShowDecimalPlaces: z.boolean(),
    typingSpeedUnit: TypingSpeedUnitSchema,
    startGraphsAtZero: z.boolean(),
    maxLineWidth: z.number().min(20).max(1000).or(z.literal(0)),
    fontSize: z.number().min(0.5).max(6),
    fontFamily: z.string().min(1).max(64),
    keymapMode: KeymapModeSchema,
    keymapLayout: z.literal("overrideSync").or(LayoutNameSchema),
    keymapStyle: KeymapStyleSchema,
    keymapLegendStyle: KeymapLegendStyleSchema,
    keymapKeys: KeymapKeysSchema,
    keymapSize: z.number().min(0.5).max(3.5),

    // theme
    flipTestColors: z.boolean(),
    colorfulMode: z.boolean(),
    customBackground: CustomBackgroundSchema,
    customBackgroundSize: CustomBackgroundSizeSchema,
    customBackgroundFilter: CustomBackgroundFilterSchema,
    autoSwitchTheme: z.boolean(),
    themeLight: z.string().min(1).max(64),
    themeDark: z.string().min(1).max(64),
    randomTheme: RandomThemeSchema,
    favThemes: z.array(z.string().min(1)).max(100),
    theme: z.string().min(1).max(64),
    customTheme: z.boolean(),
    customThemeColors: CustomThemeColorsSchema,

    // hide elements
    showKeyTips: z.boolean(),
    showOutOfFocusWarning: z.boolean(),
    capsLockWarning: z.boolean(),
    showAverage: ShowAverageSchema,
    showPb: z.boolean(),

    // hidden
    accountChart: AccountChartSchema,
  })
  .strict();

export type Config = z.infer<typeof ConfigSchema>;
export const PartialConfigSchema = ConfigSchema.partial().strict();
export type PartialConfig = z.infer<typeof PartialConfigSchema>;

export const DEFAULT_CONFIG: Config = {
  punctuation: false,
  numbers: false,
  words: 50,
  time: 15,
  mode: "time",
  quoteLength: [1],
  language: "english",
  burstHeatmap: false,

  difficulty: "normal",
  quickRestart: "off",
  repeatQuotes: "off",
  resultSaving: true,
  blindMode: false,
  alwaysShowWordsHistory: false,
  singleListCommandLine: "on",
  minWpm: "off",
  minWpmCustomSpeed: 100,
  minAcc: "off",
  minAccCustom: 90,
  minBurst: "off",
  minBurstCustomSpeed: 100,
  britishEnglish: false,
  funbox: [],
  customLayoutfluid: ["qwerty", "dvorak", "colemak"],
  customPolyglot: ["english", "spanish", "french", "german"],

  freedomMode: false,
  strictSpace: false,
  oppositeShiftMode: "off",
  stopOnError: "off",
  deleteOnError: "off",
  confidenceMode: "off",
  quickEnd: false,
  indicateTypos: "off",
  compositionDisplay: "replace",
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
  paceCaretStyle: "default",
  repeatedPace: true,

  timerStyle: "mini",
  liveSpeedStyle: "off",
  liveAccStyle: "off",
  liveBurstStyle: "off",
  timerColor: "main",
  timerOpacity: "1",
  highlightMode: "letter",
  typedEffect: "keep",
  tapeMode: "off",
  tapeMargin: 50,
  smoothLineScroll: false,
  showAllLines: false,
  alwaysShowDecimalPlaces: false,
  typingSpeedUnit: "wpm",
  startGraphsAtZero: true,
  maxLineWidth: 0,
  fontSize: 2,
  fontFamily: "Roboto_Mono",
  keymapMode: "off",
  keymapLayout: "overrideSync",
  keymapStyle: "staggered",
  keymapLegendStyle: "lowercase",
  keymapKeys: "minimal",
  keymapSize: 1,

  flipTestColors: false,
  colorfulMode: false,
  customBackground: "",
  customBackgroundSize: "cover",
  customBackgroundFilter: [0, 1, 1, 1],
  autoSwitchTheme: false,
  themeLight: "serika",
  themeDark: "serikaDark",
  randomTheme: "off",
  favThemes: [],
  theme: "serikaDark",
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

  showKeyTips: true,
  showOutOfFocusWarning: true,
  capsLockWarning: true,
  showAverage: "off",
  showPb: false,

  accountChart: ["on", "on", "on", "on"],
};

export const PresetSchema = z.object({
  _id: z.string(),
  name: z.string().min(1).max(32),
  settingGroups: z.array(z.string()).nullable().optional(),
  config: PartialConfigSchema,
});
export type Preset = z.infer<typeof PresetSchema>;

export const CreatePresetRequestSchema = z.object({
  name: z.string().trim().min(1).max(32),
  settingGroups: z.array(z.string()).nullable().optional(),
  config: PartialConfigSchema,
});
export type CreatePresetRequest = z.infer<typeof CreatePresetRequestSchema>;

export const UpdatePresetRequestSchema = CreatePresetRequestSchema.partial();
export type UpdatePresetRequest = z.infer<typeof UpdatePresetRequestSchema>;
