# Phase 6: Settings, Themes, Layouts, Sounds & Local Persistence

**Phase Goal:** Build the full `/settings` page with all 8 Monkeytype groups, live search, quick nav, semantic 10-token theme system (preset + custom theme + random/auto-switch + background image), keyboard layouts + live keymap display, Web Audio synthesized sound packs, font selector, and validated `localStorage` config persistence with import/export/reset.

---

### `P6-T01` — Build Validated `ConfigProvider` & Local Storage Persistence
- **Goal:** Create `ConfigProvider` holding the complete `@fizztype/shared` `Config` object, validating/migrating `localStorage` (`fizztype_config`), exposing typed setters (`setConfig`, `resetConfig`, `importConfig`, `exportConfig`), and integrating `quickRestart`, `difficulty`, `funbox`, `blindMode`, `confidenceMode`, `freedomMode`, `stopOnError`, `deleteOnError`, and `hideElements` across the typing test.
- **Fixes:** `AUD-010`, Parity rows (Settings persistence, Behavior/Input/HideElements settings)
- **Depends on:** `P5-T07`
- **Files:**
  - Create: `client/src/shared/context/ConfigProvider.tsx`, `client/src/shared/context/__tests__/ConfigProvider.spec.tsx`
  - Modify: `client/src/main.tsx`, `client/src/modules/typing/context/TypingProvider.tsx`, `client/src/modules/typing/components/FocusOverlay.tsx`, `client/src/modules/typing/components/CapsLockDetector.tsx`
- **Steps:**
  1. Implement `ConfigProvider` reading `localStorage.getItem("fizztype_config")`, parsing via `PartialConfigSchema.safeParse`, merging with `DEFAULT_CONFIG`, and persisting updates cleanly.
  2. Expose `importConfig(jsonString)` (validates with `PartialConfigSchema`), `exportConfig()` (pretty JSON), and `resetConfig()`.
  3. Wire `showOutOfFocusWarning`, `capsLockWarning`, `showKeyTips`, `showAverage`, `showPb`, `alwaysShowDecimalPlaces`, `typingSpeedUnit`, `fontSize`, `maxLineWidth`, and `highlightMode`/`typedEffect` to the Test page & Footer.
- **Contracts:** `useConfig()` returns `{ config, updateConfig, resetConfig, importConfig, exportConfig }`. Invalid keys in imported JSON throw/return a clear validation error without corrupting state.
- **Edge cases and failure handling:** Corrupt JSON in `localStorage` logs a warning and falls back to `DEFAULT_CONFIG` without crashing.
- **Tests:** `ConfigProvider.spec.tsx` verifies round-trip persistence, corrupt JSON recovery, `importConfig` rejecting invalid `fontSize: -5`, and `resetConfig` restoring defaults.
- **Verification commands:**
  - `cd client && pnpm test && pnpm lint`
- **Acceptance criteria:**
  - All config settings persist across page reloads in `localStorage`.
  - Invalid config imports fail gracefully.
- **Rollback:** `git reset --hard HEAD~1`.

---

### `P6-T02` — Migrate Theme System to 10 Semantic Tokens, Custom Themes, Favorites & Auto/Random Theme
- **Goal:** Fix all semantic color inversions (`AUD-013`), remove duplicate `"default"` theme (`AUD-024`), expand preset themes using documented palettes (`docs/ASSETS_LICENSES.md`), implement Custom Theme 10-color editor (`?customTheme=` share support), favorite themes, `autoSwitchTheme` (`prefers-color-scheme` light/dark), `randomTheme`, `flipTestColors`, `colorfulMode`, and custom background URL + filters.
- **Fixes:** `AUD-012`, `AUD-013`, `AUD-024`, Parity rows (Theme group)
- **Depends on:** `P6-T01`
- **Files:**
  - Create: `client/src/shared/themes/themes.ts`, `client/src/shared/themes/__tests__/themes.spec.ts`
  - Modify: `client/src/shared/context/theme.types.ts`, `client/src/shared/context/ThemeProvider.tsx`, `client/src/shared/components/ui/modal/ThemeSwitchModal.tsx`, `client/src/index.css`, `client/src/App.tsx`, `client/src/modules/typing/components/Word.tsx`, `docs/ASSETS_LICENSES.md`
  - Delete: `client/src/shared/context/theme.constant.ts`
- **Steps:**
  1. Define 10-token `ThemePalette` (`bg`, `main`, `caret`, `sub`, `subAlt`, `text`, `error`, `errorExtra`, `colorfulError`, `colorfulErrorExtra`) for all 31 preset themes (`serika_dark`, `serika`, `8008`, `80s_after_dark`, `9009`, `aether`, `alduin`, `alpine`, `arch`, `aurora`, `beach`, `bento`, `bingsu`, `bliss`, `blue_dolphin`, `blueberry_dark`, `botanical`, `breeze`, `bushido`, `cafe`, `carbon`, `catppuccin`, `dracula`, `matrix`, `monokai`, `nord`, `one_dark`, `sewing_tin`, `tokyo_night`, `solarized_dark`, `gruvbox_dark`, `minimal_light`), ensuring `sub` is always muted and `text` is always primary foreground (`AUD-013`).
  2. Set `:root` CSS variables `--bg-color`, `--main-color`, `--caret-color`, `--sub-color`, `--sub-alt-color`, `--text-color`, `--error-color`, `--error-extra-color`, `--colorful-error-color`, `--colorful-error-extra-color` in `ThemeProvider.tsx`.
  3. Implement `autoSwitchTheme` (`window.matchMedia("(prefers-color-scheme: dark)")` listener switching between `themeLight` and `themeDark`), `randomTheme` (cycles on test restart across all/fav/light/dark/custom), `customTheme` (10 color pickers + share link), `flipTestColors`, `colorfulMode`, and `customBackground` (safe `https?://` validation + blur/brightness/saturate/opacity CSS filters).
- **Contracts:** Every theme ID in `themes.ts` matches its key; `ThemeSwitchModal` allows toggling favorites (star icon) and previewing themes without leaving `sub`/`text` inverted.
- **Edge cases and failure handling:** Non-HTTP(S) `customBackground` URLs (`javascript:`, `data:text/html`) are blocked by Zod `CustomBackgroundSchema`.
- **Tests:** `themes.spec.ts` verifies every theme has valid hex colors, unique IDs matching keys, and contrast check (non-identical `bg` vs `text`/`main`); tests `autoSwitchTheme` and `customTheme` persistence.
- **Verification commands:**
  - `cd client && pnpm test && pnpm lint && pnpm build`
- **Acceptance criteria:**
  - All 30+ themes render untyped words in `--sub-color` and correctly typed letters in `--text-color` (`--main-color` when `colorfulMode` is on).
  - Custom themes and favorite themes work and persist.
- **Rollback:** `git reset --hard HEAD~1`.

---

### `P6-T03` — Implement Font Family Loader, Typography Settings & Anti-Flash Theme Boot
- **Goal:** Support font family selection (`Roboto Mono`, `JetBrains Mono`, `Fira Code`, `Source Code Pro`, `IBM Plex Mono`, `Space Mono`, `Ubuntu Mono`, `Lexend Deca`, `Nunito`, `Inter`, plus custom system font), `fontSize` (`1`–`4` rem/em), `maxLineWidth`, and inline pre-paint boot script in `index.html` preventing white flash on dark themes.
- **Fixes:** `AUD-029`, Parity rows (Appearance font/width settings)
- **Depends on:** `P6-T02`
- **Files:**
  - Create: `client/src/shared/themes/fonts.ts`
  - Modify: `client/index.html`, `client/src/index.css`, `client/src/modules/typing/components/TypingScreen.tsx`
- **Steps:**
  1. Add an inline pre-hydration script in `client/index.html` reading `fizztype_config` / `fizztype_theme` from `localStorage` to set `document.documentElement.style.backgroundColor` immediately before first paint.
  2. Create `fonts.ts` mapping font IDs to Google Fonts stylesheets (lazy `<link>` injection on demand) + CSS `--font-typing` variable applied to typing container & keymap.
  3. Apply `fontSize` and `maxLineWidth` (`ch` units, `0` = full width) to typing area and re-measure caret/line scroll on font load.
- **Contracts:** Switching `fontFamily` loads the Google Font link (once) and updates `--font-typing` immediately.
- **Edge cases and failure handling:** Offline / blocked Google Fonts falls back cleanly to system monospace (`ui-monospace, SFMono-Regular, Menlo, monospace`).
- **Tests:** Unit test verifies `fontFamily` updates CSS variable `--font-typing` and injects `<link>` once per font.
- **Verification commands:**
  - `cd client && pnpm test && pnpm build`
- **Acceptance criteria:**
  - Zero white flash when reloading in dark theme.
  - Font family, font size, and max line width visually resize the test area without breaking caret alignment.
- **Rollback:** `git reset --hard HEAD~1`.

---

### `P6-T04` — Implement Keyboard Layout Emulator & Live Visual Keymap (`TestKeymap`)
- **Goal:** Build layout emulation (`qwerty`, `dvorak`, `colemak`, `colemak_dh`, `workman`, `azerty`, `qwertz`, `norman`, `halmak`) so users can practice alternate layouts on a QWERTY keyboard, plus the on-screen `TestKeymap` (`off`, `static`, `react`, `live`, `next`) with styles (`staggered`, `alice`, `matrix`, `split`, `split_matrix`, `steno`, `steno_matrix`), legend styles (`lowercase`, `uppercase`, `blank`, `dynamic`), `keymapKeys`, and `keymapSize`.
- **Fixes:** Parity rows (Keyboard layouts & Keymap display)
- **Depends on:** `P6-T01`
- **Files:**
  - Create: `shared/src/typing/layouts.ts`, `client/src/modules/typing/engine/layout-emulator.ts`, `client/src/modules/typing/components/TestKeymap.tsx`, `client/src/modules/typing/engine/__tests__/layout-emulator.spec.ts`, `client/src/modules/typing/components/__tests__/TestKeymap.spec.tsx`
  - Modify: `client/src/modules/typing/components/WordsInput.tsx`, `client/src/modules/typing/components/TypingScreen.tsx`
- **Steps:**
  1. Define physical-key (`KeyboardEvent.code`) to character mappings in `shared/src/typing/layouts.ts` for `qwerty`, `dvorak`, `colemak`, `colemak_dh`, `workman`, `azerty`, `qwertz`.
  2. Implement `layout-emulator.ts` translating `e.code` + `Shift` when `config.layout !== "default"`, plus `oppositeShiftMode` (`off`, `on`, `keymap`) checking left/right shift hand parity.
  3. Build `TestKeymap.tsx` rendering key rows per `keymapStyle`, highlighting pressed keys (`react`), next expected key (`next`), live layout legends (`dynamic`), and `keymapSize` scaling.
- **Contracts:** With `layout = "dvorak"`, pressing physical `KeyD` (`e`) outputs `'e'` cleanly; `TestKeymap` highlights `'e'` when `keymapMode = "next"`.
- **Edge cases and failure handling:** IME/unmapped `e.code` falls back to `e.key` safely; `keymapLayout === "overrideSync"` tracks active `config.layout` (or `"qwerty"` when `"default"`).
- **Tests:** `layout-emulator.spec.ts` tests QWERTY->Dvorak/Colemak mapping and `oppositeShiftMode` enforcement; `TestKeymap.spec.tsx` renders all 7 styles and verifies `next` key highlight.
- **Verification commands:**
  - `pnpm --filter @fizztype/shared test && pnpm --filter client test`
- **Acceptance criteria:**
  - Alternate layout emulation works accurately for Dvorak, Colemak, Workman.
  - Keymap renders below typing area in all modes/styles.
- **Rollback:** `git reset --hard HEAD~1`.

---

### `P6-T05` — Implement Web Audio API Sound Synthesizer (Clean-Room Audio Packs)
- **Goal:** Build a zero-asset, clean-room Web Audio API sound synthesizer (`audio-synth.ts`) generating distinct click profiles (26 numbered profiles spanning mechanical Cherry MX Blue/Brown/Red/Black, Topre, Typewriter, Soft Pop, Beep, Cream, Nk Creams, and Osu-style clicks matching pack options `1`–`26`), 4 error sounds (`1`–`4`), and time-warning chimes (`playTimeWarning`: `1/3/5/10s`) with `soundVolume` control.
- **Fixes:** `DEC-003`, Parity rows (Sound group)
- **Depends on:** `P6-T01`
- **Files:**
  - Create: `client/src/services/audio-synth.ts`, `client/src/services/__tests__/audio-synth.spec.ts`, `client/src/modules/typing/hooks/use-typing-audio.ts`
  - Modify: `client/src/modules/typing/components/TypingScreen.tsx`, `docs/ASSETS_LICENSES.md`
- **Steps:**
  1. Implement `audio-synth.ts` lazily initializing a single `AudioContext` on user gesture, synthesizing filtered noise bursts + short pitch envelopes for click packs, low square/sawtooth tones for error packs, and gentle chime pings for time warnings.
  2. Respect `soundVolume` (`0.0`–`1.0`) and `playSoundOnClick`/`playSoundOnError`/`playTimeWarning` settings, with `previewClick(pack)` and `previewError(pack)` for Settings UI.
  3. Wire `use-typing-audio.ts` into `TypingScreen` key events and countdown warnings.
- **Contracts:** No external `.mp3`/`.wav` files are fetched or copied; all sounds play with <5ms latency via `AudioContext`.
- **Edge cases and failure handling:** Browsers without `AudioContext` (e.g., `jsdom` or blocked autoplay) no-op safely without throwing.
- **Tests:** `audio-synth.spec.ts` mocks `AudioContext` and verifies oscillators/gain nodes trigger with expected volume and cleanly no-op when `playSoundOnClick === "off"` or `AudioContext` is absent.
- **Verification commands:**
  - `cd client && pnpm test && pnpm lint`
- **Acceptance criteria:**
  - Click, error, and time-warning sounds synthesize cleanly on keypress/error/timer without network asset requests.
- **Rollback:** `git reset --hard HEAD~1`.

---

### `P6-T06` — Build Full `/settings` Page (All 8 Groups, Search, Quick Nav, Import/Export, Reset)
- **Goal:** Implement `/settings` matching Monkeytype's Settings page layout: QuickNav bar, search bar filtering across all settings, collapsible sections for Behavior, Input, Sound, Caret, Appearance, Theme, Hide Elements, and Danger Zone (Import/Export JSON modal + Reset confirmation modal), plus Custom Theme 10-color editor and preset theme grid.
- **Fixes:** `AUD-011` (`/settings`), Parity rows (Settings page & all 8 groups)
- **Depends on:** `P6-T02`, `P6-T03`, `P6-T04`, `P6-T05`
- **Files:**
  - Create: `client/src/modules/settings/pages/SettingsPage.tsx`, `client/src/modules/settings/components/QuickNav.tsx`, `SettingsSearch.tsx`, `SettingSection.tsx`, `SettingItem.tsx`, `CustomThemeEditor.tsx`, `ImportExportModal.tsx`, `ResetSettingsModal.tsx`, `client/src/modules/settings/pages/__tests__/SettingsPage.spec.tsx`
  - Modify: `client/src/App.tsx`
- **Steps:**
  1. Create reusable `SettingItem.tsx` supporting toggle buttons, multi-option segmented pills, numeric sliders/inputs, and custom widgets, with `data-setting-key` and search keyword matching.
  2. Implement `SettingsSearch.tsx` + `QuickNav.tsx` (hiding non-matching settings & empty sections live while typing in search, supporting `?scrollTo=` / deep-link highlight).
  3. Populate all 8 sections (`behavior`, `input`, `sound`, `caret`, `appearance`, `theme`, `hide elements`, `danger zone`) matching Monkeytype's settings inventory (omitting `ads` per `DEC-007`).
  4. Wire `/settings` in `App.tsx`.
- **Contracts:** Visiting `/settings` renders all 8 groups; clicking any option updates `ConfigProvider`, persists to `localStorage`, and (when authenticated in Phase 7) triggers server config sync.
- **Edge cases and failure handling:** Searching `"xyzzy"` displays `"no settings found"` empty state; resetting settings requires explicit modal confirmation.
- **Tests:** `SettingsPage.spec.tsx` tests search filtering, toggling `blindMode`, importing invalid JSON (shows error) vs valid JSON (updates config), and resetting settings.
- **Verification commands:**
  - `cd client && pnpm test && pnpm lint && pnpm build`
- **Acceptance criteria:**
  - Every setting in `ConfigSchema` (except omitted `ads`) is editable in `/settings` and persists across reload.
- **Rollback:** `git reset --hard HEAD~1`.
