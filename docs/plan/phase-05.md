# Phase 5: Test Page — Modes, Options, Caret, Result View & Command Line

**Phase Goal:** Wire the Phase 4 engine into a responsive, lag-free Test Page with hidden `<textarea>` input (desktop, mobile, IME composition), all mode sub-selectors & modals, caret/live-stats styles, complete Result View (chart, words history, replay, practice missed words, screenshot PNG), full Command Line palette (`Esc`/`Ctrl+Shift+P`), and shareable test-settings links.

---

### `P5-T01` — Build Isolated High-Performance Typing Area, Hidden Input & Word Virtualization
- **Goal:** Replace `TypingScreen.tsx` full-list re-rendering and `window` `keydown` capture hack with a focused hidden `<textarea>` (`WordsInput`), memoized per-word components (`Word` + `WordLetter`), smooth 3-line/show-all-lines/tape scrolling, and proper focus/shortcut handling.
- **Fixes:** `AUD-006`, `AUD-007`, `AUD-010`, `AUD-020`, `AUD-033`
- **Depends on:** `P4-T04`
- **Files:**
  - Create: `client/src/modules/typing/components/WordsInput.tsx`, `client/src/modules/typing/components/Word.tsx`, `client/src/modules/typing/components/CompositionDisplay.tsx`, `client/src/modules/typing/components/__tests__/TypingArea.spec.tsx`
  - Modify: `client/src/modules/typing/components/TypingScreen.tsx`, `client/src/modules/typing/components/FocusOverlay.tsx`, `client/src/modules/typing/context/TypingProvider.tsx`
- **Steps:**
  1. Create `WordsInput.tsx`: hidden `<textarea>` with `autoCapitalize="off"`, `autoComplete="off"`, `autoCorrect="off"`, `spellCheck={false}`, handling `beforeinput`, `input`, `keydown`, `compositionstart`/`update`/`end`, `blur`, and `focus` (only focusing on click/typing intent, never stealing focus from modals or links).
  2. Create `CompositionDisplay.tsx` rendering active IME composition (`off`, `below`, `replace`).
  3. Create `React.memo`-wrapped `Word.tsx` so only the currently active (and previously edited) word re-renders per keystroke—never all 400+ words.
  4. Support smooth 3-line scrolling (`smoothLineScroll`), `showAllLines`, and `tapeMode` (`off`, `letter`, `word`, `tapeMargin`).
  5. Fix restart shortcut to obey `quickRestart` (`off` = `Tab > Enter`, `tab`, `esc`, `enter`) instead of unconditional `Tab` reset, keeping `Tab` focus-accessible when test hasn't started or via settings.
  6. Remove capture-phase `e.stopImmediatePropagation()` from `TypingScreen.tsx` so browser shortcuts and modal triggers (`Escape`, `Ctrl+Shift+P`) always work.
- **Contracts:** Typing 1 character only triggers React render on 1 `<Word>` component (verified via render-count spy in tests).
- **Edge cases and failure handling:** Mobile Android virtual keyboards sending `Unidentified` `keydown` still register via `input` / `beforeinput` diffing; pasting into `WordsInput` is blocked (except if `custom` editor).
- **Tests:** `TypingArea.spec.tsx` verifies: only active `<Word>` re-renders on keystroke, IME composition renders and commits, `Ctrl+C` does not type `'c'`, `Tab > Enter` restarts when `quickRestart="off"`, and FocusOverlay dismisses cleanly.
- **Verification commands:**
  - `cd client && pnpm test`
  - `cd client && pnpm lint && pnpm build`
- **Acceptance criteria:**
  - Typing >450 words appends new words smoothly without breaking.
  - Per-keystroke render count is O(1) word, not O(N) words.
- **Rollback:** `git reset --hard HEAD~1`.

---

### `P5-T02` — Implement Mode Sub-Selectors & Modals (Custom Time/Words, Quote Search, Custom Text, Language)
- **Goal:** Make `FilterGroup`, `ModeSelector`, `DurationSelector` (dynamic per mode), and `LanguageSelector` fully functional, with modals for Custom Duration, Custom Word Count, Quote Search (by length/text), Custom Text (with saved texts & delimiter/limit controls), and Language Picker.
- **Fixes:** `AUD-008`, Parity rows (Time/Words/Quote/Zen/Custom modes & Language selector)
- **Depends on:** `P5-T01`
- **Files:**
  - Create: `client/src/modules/typing/components/TestConfigBar.tsx`, `client/src/modules/typing/components/modals/CustomDurationModal.tsx`, `CustomWordsModal.tsx`, `CustomTextModal.tsx`, `QuoteSearchModal.tsx`, `LanguageModal.tsx`, `client/src/modules/typing/components/__tests__/TestConfigBar.spec.tsx`
  - Modify: `client/src/modules/typing/components/ModeSelector.tsx`, `DurationSelector.tsx`, `FilterGroup.tsx`, `LanguageSelector.tsx`, `client/src/modules/typing/pages/Typing.tsx`
- **Steps:**
  1. Refactor `TestConfigBar.tsx` to adapt dynamically by mode:
     - `time`: `[15, 30, 60, 120]` + custom duration modal button
     - `words`: `[10, 25, 50, 100]` + custom word amount modal button
     - `quote`: `["all", "short", "medium", "long", "thicc"]` + quote search modal button (`faSearch`)
     - `zen`: hides punctuation/numbers/sub-options cleanly
     - `custom`: shows `"change"` button opening `CustomTextModal`
  2. Implement `CustomDurationModal` (seconds or `1h 30m` parser, `0` = infinite), `CustomWordsModal` (`0` = infinite), `QuoteSearchModal` (search by text/author/ID + group filter + favorite star toggle), `CustomTextModal` (textarea, pipe delimiter toggle, limit mode `none`/`word`/`time`/`section`, mode `simple`/`repeat`/`shuffle`/`random`, save/load local custom texts), and `LanguageModal` (searchable list of languages).
  3. Wire `FilterGroup` (`punctuation`, `numbers`) and `LanguageSelector` directly to active test generation & immediate test restart.
- **Contracts:** Switching mode, duration, word count, quote group, punctuation, numbers, or language immediately regenerates words and resets the timer/engine.
- **Edge cases and failure handling:** Empty custom text blocks submission with validation message; invalid custom duration `< 0` shows inline error.
- **Tests:** `TestConfigBar.spec.tsx` switches across all 5 modes, enables `punctuation` + `numbers`, opens each modal, applies custom text `"alpha|beta"`, and verifies generated words update.
- **Verification commands:**
  - `cd client && pnpm test && pnpm lint && pnpm build`
- **Acceptance criteria:**
  - All 5 modes (`time`, `words`, `quote`, `zen`, `custom`) work end-to-end on `/`.
  - Language selector and punctuation/numbers toggles actively affect generated tests.
- **Rollback:** `git reset --hard HEAD~1`.

---

### `P5-T03` — Implement Caret Styles, Smooth Caret Speeds & Pace Caret
- **Goal:** Support all Monkeytype caret styles (`off`, `default`, `block`, `outline`, `underline`, `carrot`, `banana`, `monkey`), smooth caret transition speeds (`off`, `slow`, `medium`, `fast`), and Pace Caret (`off`, `average`, `pb`, `tagPb`, `last`, `custom`, `daily`) with `paceCaretStyle` and `repeatedPace`.
- **Fixes:** Parity rows (Caret styles, Smooth caret, Pace caret)
- **Depends on:** `P5-T01`
- **Files:**
  - Create: `client/src/modules/typing/components/Caret.tsx`, `client/src/modules/typing/components/PaceCaret.tsx`, `client/src/modules/typing/hooks/use-pace-caret.ts`, `client/src/modules/typing/components/__tests__/Caret.spec.tsx`
  - Modify: `client/src/modules/typing/components/TypingScreen.tsx`
- **Steps:**
  1. Create `Caret.tsx` computing exact caret coordinates relative to `wordsContainerRef` using `offsetLeft`/`offsetTop` (avoiding expensive `getBoundingClientRect` scans when possible) and applying transition durations (`off`: 0ms, `fast`: 50ms, `medium`: 100ms, `slow`: 150ms) and styles (`default` 2px bar, `block`, `outline`, `underline`, `carrot`, `banana`, `monkey`).
  2. Create `use-pace-caret.ts` + `PaceCaret.tsx` advancing a secondary caret smoothly at target WPM (`charsPerSecond = (targetWpm * 5) / 60`) across rendered word/letter positions once test starts.
- **Contracts:** `Caret` renders with `data-caret-style="<style>"` and matches active character position (or right edge of word when at word end/extra letters).
- **Edge cases and failure handling:** Font size / viewport resize / line scroll updates caret positions via `ResizeObserver` without visual jump.
- **Tests:** `Caret.spec.tsx` verifies all 8 caret styles render and `PaceCaret` advances monotonically over elapsed time at custom 60 WPM.
- **Verification commands:**
  - `cd client && pnpm test && pnpm lint`
- **Acceptance criteria:**
  - All 8 caret styles and 4 smooth speeds work visually and in unit tests.
  - Pace caret runs independently at configured WPM.
- **Rollback:** `git reset --hard HEAD~1`.

---

### `P5-T04` — Implement Live Stats (WPM, Acc, Burst, Timer Bar/Mini/Flash) & Modes Notices
- **Goal:** Implement `LiveStats` supporting `timerStyle` (`off`, `bar`, `text`, `mini`, `flash_text`, `flash_mini`), `liveSpeedStyle`, `liveAccStyle`, `liveBurstStyle` (`off`, `text`, `mini`), `timerColor`, `timerOpacity`, `CapsLockDetector`, and active test mode notices (funbox, difficulty, PB/Avg).
- **Fixes:** Parity rows (Live WPM/Acc/Burst/Timer styles, Modes notices)
- **Depends on:** `P5-T02`
- **Files:**
  - Create: `client/src/modules/typing/components/LiveStats.tsx`, `client/src/modules/typing/components/TestModesNotice.tsx`, `client/src/modules/typing/components/__tests__/LiveStats.spec.tsx`
  - Modify: `client/src/modules/typing/components/TypingScreen.tsx`, `client/src/modules/typing/pages/Typing.tsx`
- **Steps:**
  1. Build `LiveStats.tsx` rendering top progress bar (`bar` style at viewport top), `mini` stats above words, `text` overlay styles, and `flash_text`/`flash_mini` brief interval flashes.
  2. Format speed using `typingSpeedUnit` (`wpm`, `cpm`, `wps`, `cps`, `wph`) and `alwaysShowDecimalPlaces`.
  3. Build `TestModesNotice.tsx` displaying active modifiers (`expert`/`master`, `blind`, `punctuation`, `numbers`, `funbox`, `avg` / `pb` pills) above the typing area.
- **Contracts:** Live WPM updates every tick/keystroke via `@fizztype/shared` formulas without drifting from final result WPM.
- **Edge cases and failure handling:** In `zen` mode, timer counts upward (`00:01`, `00:02`, ...); in `words` mode, shows `typedWords / totalWords` alongside optional timer.
- **Tests:** `LiveStats.spec.tsx` tests `bar`, `mini`, `text`, `off`, speed unit formatting (`wpm` vs `cpm`), and `words` counter display.
- **Verification commands:**
  - `cd client && pnpm test && pnpm lint`
- **Acceptance criteria:**
  - All timer and live stat display modes render accurately per config.
- **Rollback:** `git reset --hard HEAD~1`.

---

### `P5-T05` — Upgrade Result View (Chart Fixes, Words History, Replay, Practice Words, Screenshot PNG)
- **Goal:** Fix all `TypingResult` and `TypingChart` defects and implement interactive words history breakdown (with corrected/error/missed tooltips), keypress replay player, practice missed/slow words modal, PNG screenshot generator, and invalidation banners (`tooShort`, `afk`, `repeated`, `failed`).
- **Fixes:** `AUD-015`, `AUD-016`, `AUD-017`, Parity rows (Result view)
- **Depends on:** `P5-T04`
- **Files:**
  - Create: `client/src/modules/typing/components/ResultWordsHistory.tsx`, `client/src/modules/typing/components/ResultReplay.tsx`, `client/src/modules/typing/components/modals/PracticeWordsModal.tsx`, `client/src/services/screenshot.ts`, `client/src/modules/typing/pages/__tests__/TypingResult.spec.tsx`
  - Modify: `client/src/modules/typing/components/TypingChart.tsx`, `client/src/modules/typing/pages/TypingResult.tsx`
- **Steps:**
  1. Fix `TypingChart.tsx`: scale Y-axis naturally (`startGraphsAtZero` config toggle, no hardcoded `120` floor), remove fabricated `avgWpm` padding for missing seconds, display `wpm` + `raw` (burst) + `err` markers + hover hairline & tooltip.
  2. Fix `TypingResult.tsx` session time formatter (`hh:mm:ss` for >=60s) and `Theme` styling (`border-[var(--main-color)]`), add invalidation notice banner when `resultData.check !== "ok"`, and wire `"Sign in to save your result"` button to navigate(`/login`) (persisting `lastSignedOutResult` in localStorage so it can be claimed/shown).
  3. Implement `ResultWordsHistory.tsx` (`alwaysShowWordsHistory` + toggle button) showing each word, typed vs target diffs, and burst speed highlight.
  4. Implement `ResultReplay.tsx` (`faBackwardStep`) replaying recorded `EventLog` keystrokes in real time (`1x`/`2x`/`0.5x`, play/pause).
  5. Implement `PracticeWordsModal.tsx` (`faTriangleExclamation`) letting users restart with missed words and/or slowest words in custom mode.
  6. Implement `screenshot.ts` rendering a crisp themed PNG onto `<canvas>` (with FizzType watermark, stats, and chart) supporting Copy Image to Clipboard and Download PNG.
- **Contracts:** `TypingResult` renders `wpm`, `acc`, `raw`, `characters`, `consistency`, `time`, chart, and interactive buttons for Next Test, Restart (`Tab > Enter`), Practice Words, Words History, Replay, and Screenshot.
- **Edge cases and failure handling:** Clipboard `ClipboardItem` image write unsupported in some browsers -> gracefully falls back to PNG download + toast notification.
- **Tests:** `TypingResult.spec.tsx` tests `120s` -> `00:02:00` formatting, chart scaling for 35 WPM test, toggling words history, starting replay, opening practice modal, and sign-in navigation.
- **Verification commands:**
  - `cd client && pnpm test && pnpm lint && pnpm build`
- **Acceptance criteria:**
  - Every Result View toolbar button performs its real function.
  - Session time, chart axes, and decimal/rounded stats match Monkeytype behavior.
- **Rollback:** `git reset --hard HEAD~1`.

---

### `P5-T06` — Build Full Command Line Palette (`Esc` / `Ctrl+Shift+P`)
- **Goal:** Replace `Ctrl+Shift+P` -> `ThemeSwitchModal` shortcut with a full hierarchical + single-list searchable Command Line palette reachable via `Escape` or `Ctrl+Shift+P` (or footer command hint), controlling every setting, theme, mode, duration, language, funbox, navigation route, and test action.
- **Fixes:** `AUD-014`, Parity rows (Command line palette)
- **Depends on:** `P5-T02`
- **Files:**
  - Create: `client/src/shared/context/CommandLineProvider.tsx`, `client/src/shared/components/ui/modal/CommandLineModal.tsx`, `client/src/shared/commandline/commands.ts`, `client/src/shared/components/ui/modal/__tests__/CommandLineModal.spec.tsx`
  - Modify: `client/src/shared/components/layout/footer/Footer.tsx`, `client/src/main.tsx`
- **Steps:**
  1. Create `commands.ts` defining command tree & flat searchable items (Settings toggles/enums, Mode/Time/Words/Quote/Language, Themes with live hover preview, Funbox, Caret, Sound, Navigation routes, Test actions like Bail Out / Practice).
  2. Create `CommandLineModal.tsx` supporting ArrowUp/Down navigation, Enter execution, Backspace/Escape breadcrumb pop, fuzzy/substring search, `singleListCommandLine` toggle (`on`/`manual`), and live preview callbacks (themes, fonts).
  3. Update `Footer.tsx` and global hotkey listener so both `Escape` (when no other modal is open) and `Ctrl/Cmd+Shift+P` open `CommandLineModal`.
- **Contracts:** Typing `"theme dracula"` or `"mode words"` + Enter executes the action immediately and closes (or drills into sub-commands).
- **Edge cases and failure handling:** Pressing `Escape` while another modal (e.g., CustomTextModal) is open closes that modal rather than opening CommandLine; inside an `<input>`, `Escape` blurs or closes appropriately.
- **Tests:** `CommandLineModal.spec.tsx` tests opening via `Escape` and `Ctrl+Shift+P`, searching `"time 60"`, previewing & applying a theme, and navigating to `/settings`.
- **Verification commands:**
  - `cd client && pnpm test && pnpm lint`
- **Acceptance criteria:**
  - Command Line opens on `Esc` and `Ctrl+Shift+P` and reaches every test setting, theme, and route.
- **Rollback:** `git reset --hard HEAD~1`.

---

### `P5-T07` — Implement Shareable Test-Settings Links & 404 Page Wiring
- **Goal:** Add shareable test-settings URL encoding/decoding (`?testSettings=...` and Share Test Settings modal) and replace catch-all `<Route path="*" element={<Typing />} />` with a dedicated `NotFoundPage` (404) and placeholder route shells until Phases 6–11 fill them in.
- **Fixes:** `AUD-011`, Parity rows (Shareable test-settings links, 404)
- **Depends on:** `P5-T06`
- **Files:**
  - Create: `client/src/modules/typing/url-actions.ts`, `client/src/modules/typing/components/modals/ShareTestSettingsModal.tsx`, `client/src/shared/pages/NotFoundPage.tsx`, `client/src/modules/typing/__tests__/url-actions.spec.ts`
  - Modify: `client/src/App.tsx`
- **Steps:**
  1. Implement `url-actions.ts` encoding/decoding `testSettings` (mode, mode2, punctuation, numbers, language, difficulty, funbox, customText) safely via Base64URL + Zod validation (`?testSettings=...` and `?customTheme=...`), stripping query params after applying on `/`.
  2. Add `"Share test settings"` command to Command Line and modal copying share URL.
  3. Create `NotFoundPage.tsx` (themed 404 page with `"Back to test"` button) and update `App.tsx` `<Route path="*" element={<NotFoundPage />} />`.
- **Contracts:** Navigating to `/?testSettings=<valid_base64>` applies the encoded mode/options and cleans the URL; navigating to `/nonexistent` renders `NotFoundPage`.
- **Edge cases and failure handling:** Corrupt or oversized `?testSettings=` query param is safely ignored with a non-blocking warning toast instead of crashing.
- **Tests:** `url-actions.spec.ts` verifies round-trip encode/decode, invalid payload rejection, and `<NotFoundPage />` rendering on unknown routes.
- **Verification commands:**
  - `cd client && pnpm test && pnpm lint && pnpm build`
- **Acceptance criteria:**
  - Shareable test-settings URLs apply cleanly.
  - Unknown routes render 404 instead of silently rendering `<Typing />`.
- **Rollback:** `git reset --hard HEAD~1`.
