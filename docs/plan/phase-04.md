# Phase 4: Typing Engine & Scoring (Fully Unit Tested)

**Phase Goal:** Build a deterministic, pure TypeScript typing engine and scoring core in `@fizztype/shared` (plus client engine orchestrator and clean-room word/punctuation/number generators) matching Monkeytype's exact WPM, raw WPM, accuracy, `kogasa` consistency, character breakdown, and per-second history math—with comprehensive unit tests using hand-calculated examples.

---

### `P4-T01` — Implement Pure Scoring & Event-Log Stats Engine in `@fizztype/shared`
- **Goal:** Implement `countChars`, `calculateWpm`, `kogasa`, `mean`, `stdDev`, `roundTo2`, `getChars`, `getAccuracy`, `getWpmHistory`, `getBurstHistory`, `getErrorCountHistory`, and `getResultStats` in `shared/src/scoring/`.
- **Fixes:** `AUD-001`, `AUD-002`, `AUD-003`, `AUD-004`, `AUD-005`
- **Depends on:** `P3-T04`
- **Files:**
  - Create: `shared/src/scoring/numbers.ts`, `shared/src/scoring/chars.ts`, `shared/src/scoring/event-log.ts`, `shared/src/scoring/stats.ts`, `shared/src/__tests__/scoring.spec.ts`
  - Modify: `shared/src/index.ts`
- **Steps:**
  1. Implement `shared/src/scoring/numbers.ts`: `roundTo1`, `roundTo2`, `mean`, `stdDev` (population `/ n`), `kogasa(cov) = 100 * (1 - Math.tanh(cov + cov**3/3 + cov**5/5))`, `calculateWpm(charCount, durationSeconds)`, `convertSpeedUnit(wpm, unit)` (`wpm`, `cpm = wpm*5`, `wps = wpm/60`, `cps = (wpm*5)/60`, `wph = wpm*60`).
  2. Implement `shared/src/scoring/chars.ts`: `countChars(inputWord, targetWord, creditPartial, committed)` accurately classifying `allCorrect`, `correctWord` (only full correct words, or valid prefix on active word when `creditPartial=true`), `incorrect`, `extra`, `missed`.
  3. Implement `shared/src/scoring/event-log.ts` & `stats.ts`: replay `TestEvent` stream (`keydown`, `keyup`, `input`, `composition`, `timer`) per word, compute `getChars`, `getAccuracy` (`correctInputs / (correctInputs + incorrectInputs) * 100` where backspacing does NOT erase prior errors from denominator), `getWpmHistory`, `getBurstHistory` (per-second `calculateWpm(kps, intervalSec)`), `getErrorCountHistory`, `getAfkDuration`, `getKeypressSpacing`, `getKeypressOverlap`, `getMissedWords`, and `getResultStats`.
  4. Export all scoring types and functions from `shared/src/index.ts`.
- **Contracts:** `getResultStats(eventLog)` returns `{ wpm, rawWpm, acc, testDuration, charStats: [correctWord, incorrect, extra, missed], charTotal, consistency, wpmConsistency, keyConsistency, afkDuration, startToFirstKey, lastKeyToEnd, keyOverlap }`.
- **Edge cases and failure handling:**
  - 0 inputs or 0 duration -> `wpm = 0`, `rawWpm = 0`, `acc = 0`, `consistency = 0` (never `NaN` or `Infinity`).
  - Repeatedly typing `'a'` then Backspace then `'a'` -> `correctWord` counts `'a'` **once** (`1`), while accuracy denominator reflects all insert attempts.
  - Partial last word in `time` mode -> credited to `correctWord` only if `targetWord.startsWith(typed)`. In `words` mode -> only credited if whole word matches.
- **Tests:** `shared/src/__tests__/scoring.spec.ts` with >=20 hand-calculated test cases:
  - Worked example from `AUDIT.md` Section 2.2 (`"hello world"` with `"hal"` -> Backspace x2 -> `"ello wor"` in 15s -> `wpm = 7.2`, `rawWpm = 7.2`, `acc = 80`).
  - Backspace spam exploit attempt -> WPM stays capped at target word length.
  - `kogasa(0) === 100`, `kogasa(0.5)` exact check, empty array `consistency === 0`.
  - Extra chars, missed chars (skipping word early), Korean/Unicode multi-codepoint words, speed unit conversions (`cpm`, `wps`, `cps`, `wph`).
- **Verification commands:**
  - `pnpm --filter @fizztype/shared build && pnpm --filter @fizztype/shared test`
- **Acceptance criteria:**
  - All hand-calculated scoring unit tests pass.
  - Zero `NaN` or `Infinity` outputs on degenerate inputs.
- **Rollback:** `git reset --hard HEAD~1`.

---

### `P4-T02` — Build Client Typing Engine State Machine, Monotonic Timer & Input Modes
- **Goal:** Create a framework-agnostic client typing engine (`client/src/modules/typing/engine/`) managing active word state, monotonic `performance.now()` timer, `EventLog` recording, all 5 test modes (`time`, `words`, `quote`, `zen`, `custom`), `backspace` across words (`freedomMode`), `Ctrl+Backspace`, `confidenceMode`, `stopOnError`, `deleteOnError`, `strictSpace`, `quickEnd`, `blindMode`, `lazyMode`, and `composition`/IME events.
- **Fixes:** `AUD-001`, `AUD-006`, `AUD-009`, Parity rows (Modes, Input behaviors)
- **Depends on:** `P4-T01`
- **Files:**
  - Create: `client/src/modules/typing/engine/typing-engine.ts`, `client/src/modules/typing/engine/timer.ts`, `client/src/modules/typing/engine/__tests__/typing-engine.spec.ts`, `client/src/modules/typing/engine/__tests__/timer.spec.ts`
- **Steps:**
  1. Implement `timer.ts` anchored to `performance.now()` + `Date.now()` start timestamp, firing 1-second boundary callbacks without drift, pausing/terminating cleanly, and recording `timer` events (`start`, `step`, `end`).
  2. Implement `TypingEngine` class/store handling:
     - `insertText(char)` preserving case and Unicode/punctuation; max 20 extra chars; `stopOnError` (`off`, `word`, `letter`); `deleteOnError` (`off`, `letter`, `letter_hard`, `word`, `word_hard`).
     - `backspace()` respecting `confidenceMode` (`off`, `on` blocks going back to previous word, `max` blocks all backspace) and `freedomMode` (allows returning to previous typed words even if correct, otherwise only if previous word was wrong).
     - `deleteWordBackward()` (`Ctrl/Alt+Backspace`).
     - `space()` enforcing `strictSpace` (requires typing >=1 char unless `strictSpace` off), advancing word or triggering `quickEnd` on last word of `words`/`quote`/`custom` when `quickEnd` is on and last word matches without extra space.
     - `zen` mode allowing arbitrary user-typed words until `Shift+Enter` or bailout (`Escape`/finish).
     - `difficulty` checks (`expert`: fail test on advancing past incorrect word; `master`: fail test on any incorrect keystroke) and `minWpm`/`minAcc`/`minBurst` fail checks.
     - `bailOut()` support (`Shift+Enter` / command line) marking `bailedOut: true`.
- **Contracts:** `TypingEngine` emits snapshots `{ words, typedWords, activeWordIndex, status: "idle"|"running"|"finished"|"failed"|"bailedOut", elapsedMs, liveWpm, liveRaw, liveAcc, liveBurst }` and produces `EventLog` + `CompletedResult` via `@fizztype/shared`.
- **Edge cases and failure handling:**
  - Modifier keys (`Ctrl`, `Alt`, `Meta`) never insert text.
  - IME composition (`compositionStart`/`Update`/`End`) updates active composition string without premature error marks until committed.
  - `zen` mode with 0 typed words on bailout produces `tooShort` result check instead of saving.
- **Tests:** `typing-engine.spec.ts` & `timer.spec.ts` testing:
  - Case sensitivity (uppercase `A` vs `a` marks incorrect).
  - `Ctrl+Backspace` deletes entire current word or jumps back.
  - `freedomMode` + `confidenceMode` (`on` / `max`).
  - `stopOnError` (`word` / `letter`), `difficulty` (`expert` / `master` failing test immediately).
  - `words` mode completing on exact last character (`quickEnd: true`) vs requiring Space (`quickEnd: false`).
  - `zen` mode creating dynamic words as typed.
  - Monotonic timer advancing exact seconds under fake `performance.now()` clocks.
- **Verification commands:**
  - `cd client && pnpm test`
- **Acceptance criteria:**
  - All engine and timer tests pass.
  - Engine handles all 5 modes and input modifiers with zero DOM dependencies.
- **Rollback:** `git reset --hard HEAD~1`.

---

### `P4-T03` — Implement Clean-Room Word Lists, Languages, Punctuation, Numbers & Quotes Generator
- **Goal:** Replace static `sampleWords` with clean-room frequency-ranked wordlists (English 200/1k/5k/10k, British English mapping, Spanish, French, German, Python/JavaScript/TypeScript/Rust code snippets), Fisher-Yates shuffled infinite/finite word generation, punctuation & number injectors, and public-domain starter quotes.
- **Fixes:** `AUD-007`, `AUD-008`, `DEC-003`
- **Depends on:** `P4-T02`
- **Files:**
  - Create: `docs/ASSETS_LICENSES.md`, `client/public/wordlists/english.json`, `english_1k.json`, `english_5k.json`, `spanish.json`, `french.json`, `german.json`, `code_javascript.json`, `code_python.json`, `client/public/quotes/english.json`, `shared/src/typing/languages.ts`, `shared/src/typing/punctuation.ts`, `client/src/modules/typing/engine/words-generator.ts`, `client/src/modules/typing/engine/__tests__/words-generator.spec.ts`
  - Delete: `client/src/shared/data/sample-words.data.ts` (once replaced)
- **Steps:**
  1. Generate clean-room permissively licensed word lists (e.g., from public-domain word frequency corpora / standard keywords) and public-domain literary/historical quotes (`short`, `medium`, `long`, `thicc`), documenting every source and license in `docs/ASSETS_LICENSES.md`.
  2. Implement `shared/src/typing/languages.ts` listing all supported languages (`english`, `english_1k`, `english_5k`, `english_10k`, `spanish`, `french`, `german`, `code_javascript`, `code_typescript`, `code_python`, `code_rust`) and `britishEnglish` US->UK word pairs.
  3. Implement `shared/src/typing/punctuation.ts` injecting capitalization, periods, commas, quotes, parentheses, hyphens, colons, semicolons, question/exclamation marks, and random numbers cleanly.
  4. Implement `words-generator.ts` supporting `time` (initial 100 words + `appendWords(batch)` as user nears end), `words` (exact `N` words, or infinite when `0`), `quote` (filtered by `quoteLength` groups `0..3`), `custom` (`repeat`, `shuffle`, `random`, pipe delimiter, `word`/`time`/`section` limits), and `zen` (`[]`).
- **Contracts:** `generateWords(settings, languageData, rng?)` returns `{ words: string[], quote?: QuoteMeta }`; `appendMoreWords(...)` guarantees no two consecutive identical words in random mode.
- **Edge cases and failure handling:** Failed fetch of `/wordlists/<lang>.json` falls back gracefully to bundled `english` 200-word fallback and shows non-blocking toast error.
- **Tests:** `words-generator.spec.ts` verifies deterministic seeded shuffle, no consecutive duplicates, punctuation frequency, numbers toggle, custom text pipe delimiter + limits, and `appendMoreWords` beyond 500 words.
- **Verification commands:**
  - `pnpm --filter @fizztype/shared test`
  - `pnpm --filter client test`
- **Acceptance criteria:**
  - Infinite word generation works seamlessly beyond 1,000 words (`AUD-007` resolved).
  - Every asset file is logged in `docs/ASSETS_LICENSES.md` with non-GPL permissive/public-domain provenance.
- **Rollback:** `git reset --hard HEAD~1`.

---

### `P4-T04` — Implement Funbox Modifiers & Min-Speed/Acc/Burst Validators
- **Goal:** Implement funbox metadata, compatibility matrix, and text/behavior modifiers in `@fizztype/shared` and client engine (covering word transforms like `ALL_CAPS`, `rAnDoMcAsE`, `sPoNgEcAsE`, `capitals`, `backwards`, `ddoouubblleedd`, `underscore_spaces`, `nospace`, `gibberish`, `ascii`, `specials`, `IPv4`, `IPv6`, `binary`, `hexadecimal`, `morse`, `rot13`, `58008`, `no_quit`, plus visual/memory CSS hooks like `mirror`, `upside_down`, `memory`, `read_ahead`, `crt`, `nausea`, `earthquake`, `layoutfluid`).
- **Fixes:** Parity rows (Funbox modifiers, Difficulty, Min Speed/Acc/Burst)
- **Depends on:** `P4-T03`
- **Files:**
  - Create: `shared/src/typing/funbox.ts`, `shared/src/__tests__/funbox.spec.ts`, `client/src/modules/typing/engine/funbox-effects.ts`, `client/src/modules/typing/engine/__tests__/funbox-effects.spec.ts`
- **Steps:**
  1. Define all funbox specs in `shared/src/typing/funbox.ts` with `name`, `description`, `properties`, `canGetPb` (whether PBs are allowed), and `checkFunboxCompatibility(selected: FunboxName[])`.
  2. Implement word/character transform pipeline (`applyFunboxWordTransforms`) and live failure rules (`minWpm`, `minAcc`, `minBurst` fixed/flex checks).
- **Contracts:** `checkFunboxCompatibility(["mirror", "upside_down"])` detects incompatible/conflicting funbox flags accurately.
- **Edge cases and failure handling:** Incompatible funbox combination prevents toggling and surfaces clear reason; `no_quit` blocks restart hotkey during active test.
- **Tests:** Unit tests for compatibility checks, `rot13`, `morse`, `binary`, `IPv4`, `58008`, `ALL_CAPS`, `ddoouubblleedd`, and `minWpm`/`minAcc` failure triggers.
- **Verification commands:**
  - `pnpm --filter @fizztype/shared test`
  - `pnpm --filter client test`
- **Acceptance criteria:**
  - Funbox compatibility and word transforms pass all unit tests.
  - `minWpm`, `minAcc`, `minBurst` fail checks integrate with `TypingEngine`.
- **Rollback:** `git reset --hard HEAD~1`.
