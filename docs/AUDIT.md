# FizzType Phase 0 Audit (`docs/AUDIT.md`)

**Date:** 2026-12-14  
**Scope:** Full read-only discovery and audit of `client/`, `server/`, and root config against Monkeytype (`https://monkeytype.com` and `github.com/monkeytypegame/monkeytype`).  
**Browser note:** Live Chrome DevTools inspection of `https://monkeytype.com` failed (`DevToolsActivePort` missing at `/home/vishnuthangaraj/.config/google-chrome/DevToolsActivePort`). Reference scoring formulas, architecture, and feature contracts were researched via web search against `github.com/monkeytypegame/monkeytype` (`frontend/src/`, `backend/src/`, `packages/`), while live-browser visual details and uninspected sub-options are marked **Unverified** in `docs/PARITY_MATRIX.md`.

---

## Executive Summary (Worst Problems)

> **Phase 5 Progress Note:** `AUD-001`–`AUD-017`, `AUD-019`, `AUD-020`, `AUD-023`, `AUD-025`–`AUD-028`, and `AUD-031`–`AUD-033` are **CLOSED**. Phase 5 completed Test Page modes/options/modals, caret & pace caret, live stats, Result View (chart, words history, replay, practice words, PNG screenshot), Command Line (`Esc`/`Ctrl+Shift+P`), shareable `?testSettings=` links, and `NotFoundPage` (404). Open audit items remain scoped to Phases 6–11 (`AUD-018` navbar bell inbox in Phase 10; `AUD-021`/`AUD-022`/`AUD-024`/`AUD-029`/`AUD-030` in Phases 6, 11). See `docs/PROGRESS.md`.

FizzType is currently an early client-side prototype (15/30/60/120s English typing test + result view + theme modal + legal pages) paired with a 12-line Express server stub. **It cannot serve as a production typing platform or Monkeytype replica without foundational work across both layers:**

1. **Broken Scoring & Typing Engine (`AUD-001` – `AUD-007`):** `charStats.correct` is incremented per keystroke and never decremented on `Backspace`, and wrong words still award partial WPM (`use-typing-keypress.ts:75-109, 127`). Repeatedly typing and backspacing inflates WPM and accuracy indefinitely. Consistency uses a linear `1 - stdDev/mean` formula instead of Monkeytype's `kogasa` sigmoid (`TypingScreen.tsx:163-178`). Keypresses are forced lowercase (`e.key.toLowerCase()`), symbols outside a narrow regex are dropped, and `Ctrl`/`Cmd` shortcuts inject characters into the test (`use-typing-keypress.ts:157-160`).
2. **Timer & Mode Stubs (`AUD-007` – `AUD-010`):** Only 15/30/60/120s timed mode runs. Selecting `words`, `quote`, `zen`, or `custom` in `ModeSelector`, toggling `punctuation`/`numbers`, or clicking `LanguageSelector` has zero effect on test generation or completion. Words come from a fixed, unshuffled 432-word array (`sampleWords`), breaking after word 432 (`use-typing-keypress.ts:63`, `TypingScreen.tsx:459`). The timer uses drifting `setInterval(..., 1000)` and `Tab` immediately resets instead of `Tab > Enter`.
3. **Server Is a Non-Functional Stub (`AUD-025`, `AUD-026`, `AUD-031`):** `server/src/app.ts` is 12 lines, logs the entire `req` object (`console.log(req)`), hardcodes port `6969`, ignores `.env`, has no MongoDB connection, no auth, no validation, no error handler, no CORS/security headers, no tests, and no `build` script. `server/tsconfig.json` sets `"types": []`, and `server` fails `pnpm audit` with 15 vulnerabilities (1 critical `mongodb`, 6 high, 8 moderate) plus blocked `bcrypt`/`esbuild` build scripts (`ERR_PNPM_IGNORED_BUILDS`).
4. **Client ESLint Failures & Unused Dependencies (`AUD-019`, `AUD-032`):** `client` fails `pnpm lint` with 12 problems (11 errors, 1 warning: `react-hooks/refs`, `react-hooks/set-state-in-effect`, `no-useless-assignment`, `react-hooks/exhaustive-deps`). `client/package.json` includes unused `antd`, `@reduxjs/toolkit`, `react-redux`, `axios`, `js-cookie`, and `client/vite.config.ts` references non-existent SCSS files.
5. **Broken Theme & Route Wiring (`AUD-011` – `AUD-014`):** Three themes (`t8008`, `t80sAfterDark`, `t9009`) fail to apply because their object key differs from `.id` (`ThemeProvider.tsx:47-59`). Ten themes invert `primary` vs `tertiary`, making typed text dimmer than untyped text (`theme.constant.ts:246-366`). `App.tsx:69` maps `<Route path="*" element={<Typing />} />`, hiding 404s and making `/leaderboards`, `/about`, `/settings`, `/login`, and `/account-settings` silently render the home test. `Ctrl+Shift+P` opens `ThemeSwitchModal` rather than a command line, and `Escape` does nothing (`Footer.tsx:31-45`).
6. **Per-Keystroke Full Re-Render & Layout Thrashing (`AUD-033`):** Every keystroke re-renders all 432 words (~3,000+ `<span>`s) and runs `getBoundingClientRect()` and `offsetTop` scans inside `useLayoutEffect` (`TypingScreen.tsx:305-350, 459-525`).

---

## 1. Repository & Baseline Inventory

### 1.1 Stack & Versions
- **Runtime / Package Manager:** Node `v26.15.0`, `pnpm 12.23.0` (`server/package.json` declares `pnpm@12.9.0`).
- **Client (`client/package.json`):** React `^19.2.8`, TypeScript `~6.0.2`, Vite `^8.3.0` (`8.4.2` runtime observed during build), Tailwind CSS `^4.3.3`, React Router DOM `^7.18.4`, FontAwesome `^7.3.1`. Unused dependencies installed: `antd ^6.6.5`, `@reduxjs/toolkit ^2.13.0`, `react-redux ^9.3.0`, `axios ^1.20.0`, `js-cookie ^3.0.8`.
- **Server (`server/package.json`):** Express `^5.2.1`, Mongoose `^9.10.4`, Zod `^4.6.5`, `bcrypt ^6.0.0`, `jsonwebtoken ^9.0.3`, `cors ^2.8.6`, `dotenv ^18.0.5`, TypeScript `5.9.3`, `tsx ^4.23.15`, `nodemon ^3.1.14`.
- **Deployment (`vercel.json`):** Multi-service config routing `/api/(.*)` -> `server` and `/(.*)` -> `client`.
- **Environment (`server/.env`):** Untracked (`.gitignore:41`). Contains 15 keys (`NODE_ENV`, `PORT`, `CLIENT_ORIGIN`, `MONGO_URI`, `REDIS_URL`, `JWT_ACCESS_SECRET`, `JWT_REFRESH_SECRET`, `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`, `GOOGLE_CALLBACK_URL`, `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASS`, `SMTP_FROM`); values never printed or read into reports per Rule 9. No `.env.example` exists in `client/` or `server/`.
- **Stale / Empty Artifacts:** Empty directories remain from prior reset (`client/e2e`, `client/src/test`, `client/src/__tests__`, `client/src/services/__tests__`, `server/src/{config,controllers,middleware,models,routes,scripts,__tests__,utils}`, `shared/src/{api,schemas,__tests__}`), plus `client/test-results/.last-run.json`.
- **License (`LICENSE`):** GNU Affero General Public License v3 (AGPL-3.0).

### 1.2 Baseline Command Results
| Area | Command | Exit / Result | Notes |
|---|---|---|---|
| Client typecheck | `cd client && ./node_modules/.bin/tsc -b --noEmit` | Exit `0` | 0 errors (`tsconfig.app.json` omits `"strict": true`) |
| Client lint | `cd client && pnpm lint` | **Exit `1`** | **12 problems (11 errors, 1 warning)** in `TypingChart.tsx`, `TypingScreen.tsx`, `use-typing-keypress.ts`, `ThemeSwitchModal.tsx` |
| Client prod build | `cd client && pnpm build` | Exit `0` (290ms) | Built 77 modules; `index` JS chunk `413.68 kB` (`125.90 kB` gzip) |
| Client tests | — | **Not configured** | No test runner or test files exist |
| Client / Root security | `pnpm audit` / `cd client && pnpm audit` | Exit `0` | 0 advisories after pnpm lockfile resolution, though unused `antd`/`axios`/`redux` remain in `package.json` |
| Server typecheck | `cd server && pnpm exec tsc --noEmit` | Exit `0` | Only passes because `src/app.ts` is 12 lines (`tsconfig.json` has `"types": []`); pnpm warned `ERR_PNPM_IGNORED_BUILDS` (`bcrypt`, `esbuild`) |
| Server run | `cd server && timeout 2 ./node_modules/.bin/tsx src/app.ts` | Prints `Server started` (timeout exit `124`) | Listens on hardcoded `:6969`, ignores `.env` |
| Server test | `cd server && pnpm test` | **Exit `1`** | Stub: `"Error: no test specified"` |
| Server build/lint | — | **Not configured** | No `build`, `typecheck`, or `lint` script in `server/package.json` |
| Server security | `cd server && pnpm audit` | **Exit `1` (15 vulnerabilities)** | 1 critical (`mongodb`), 6 high (`zod`, `body-parser`, `mongoose`), 8 moderate (`minimatch`, `mongoose`, `mongodb`) |

### 1.3 Current Architecture & Data Flow
```mermaid
flowchart LR
  subgraph Client ["Client (React 19 + Vite 8 + Tailwind v4)"]
    TP[ThemeProvider\nlocalStorage: fizztype_theme] --> App
    TypP[TypingProvider\nduration, mode, filterGroup, resultData] --> App
    App --> Main[MainLayout: Navbar + Outlet + Footer]
    App --> Plain[PlainLayout: Privacy/Security/Terms]
    Main --> Typ[Typing Page]
    Typ -->|isTestCompleted=false| TS[TypingScreen + useTypingKeyPress + sampleWords]
    Typ -->|isTestCompleted=true| TR[TypingResult + TypingChart]
    Footer --> Modals[Contact / Support / ChangeLogs / ThemeSwitch]
  end
  subgraph Server ["Server (Express 5 Stub)"]
    AppTS[server/src/app.ts\nGET / only on :6969]
  end
  Client -. "No API calls implemented" .-> Server
```

### 1.4 Files Read & Skipped Inventory (Rule 1)
- **Read (all 65 non-doc source, config, schema, asset, and root files + existing `docs/` files):**
  - Root: `.gitignore`, `LICENSE`, `README.md`, `vercel.json`
  - Server: `server/package.json`, `server/tsconfig.json`, `server/src/app.ts`, plus key names only of `server/.env` via `awk`
  - Client root & config: `client/package.json`, `client/eslint.config.js`, `client/index.html`, `client/tsconfig.json`, `client/tsconfig.app.json`, `client/tsconfig.node.json`, `client/vite.config.ts`, `client/test-results/.last-run.json`
  - Client assets: `client/public/favicon.svg`, `client/public/icons.svg`
  - Client entry & config: `client/src/main.tsx`, `client/src/App.tsx`, `client/src/index.css`, `client/src/config/app-config.ts`, `client/src/config/change-logs.ts`
  - Client legal: `client/src/modules/legal/constants/privacy-policy.constant.ts`, `terms-of-service.constant.ts`, `client/src/modules/legal/pages/PrivacyPolicy.tsx`, `Security.tsx`, `TermsOfService.tsx`
  - Client typing: `client/src/modules/typing/types/typing.types.ts`, `state/initial-typing-state.ts`, `context/index.ts`, `typing.types.ts`, `typing.context.ts`, `TypingProvider.tsx`, `hooks/use-typing.ts`, `use-typing-caps.ts`, `use-typing-keypress.ts`, `constant/typing-duration.constant.ts`, `typing-filter.constant.ts`, `typing-mode.constant.ts`, `components/CapsLockDetector.tsx`, `DurationSelector.tsx`, `FilterGroup.tsx`, `FocusOverlay.tsx`, `LanguageSelector.tsx`, `ModeSelector.tsx`, `TestReset.tsx`, `TypingChart.tsx`, `TypingScreen.tsx`, `pages/Typing.tsx`, `TypingResult.tsx`
  - Client shared: `client/src/shared/context/index.ts`, `theme.constant.ts`, `theme.context.ts`, `ThemeProvider.tsx`, `theme.types.ts`, `data/sample-words.data.ts`, `components/ui/Logo/BrandIcon.tsx`, `Logo.tsx`, `components/layout/topbar/TopBar.tsx`, `components/layout/navbar/constant/navbar.items.ts`, `Navbar.tsx`, `components/layout/footer/constant/footer.links.ts`, `components/FooterKeys.tsx`, `Footer.tsx`, `components/ui/modal/constant/contact-mail-subject.ts`, `ChangeLogsModal.tsx`, `ContactModal.tsx`, `SupportModal.tsx`, `ThemeSwitchModal.tsx`
- **Skipped (with reasons):**
  - `client/node_modules/**`, `server/node_modules/**`, `node_modules/**` — third-party dependencies (Rule 1).
  - `client/dist/**`, `server/dist/**`, `shared/dist/**` — build outputs (Rule 1).
  - `pnpm-lock.yaml` — generated lockfile (inspected via `pnpm audit`).
  - `.git/**` — git internals (inspected via `git status` / `git log`).
  - `server/.env` values — skipped per Rule 9 (only checked variable names via `awk`).

---

## 2. Scoring Math Verification & Worked Examples

### 2.1 Reference Definitions (Verified via `github.com/monkeytypegame/monkeytype` web search)
From `monkeytypegame/monkeytype` (`frontend/src/ts/test/test-stats.ts`, `packages/event-log/`, `packages/util/`):
- **Net WPM:** Standard word = 5 characters. Measures speed over **correctly typed words only** (plus trailing spaces on committed correct words; active partial word at timed/bailed-out end only if prefix matches): `(correctWordChars / 5) * (60 / elapsedSeconds)`.
- **Raw WPM:** Measures speed from final word state characters `(allCorrect + incorrect + extra) / 5 * (60 / elapsedSeconds)` (not counting deleted keystrokes).
- **Accuracy:** Keypress-level ratio `(correctKeypresses / (correctKeypresses + incorrectKeypresses)) * 100` (deleted errors remain in denominator).
- **Consistency:** Coefficient of variation (`cov = stdDev / mean`) of per-second raw WPM bursts mapped through `kogasa(cov) = 100 * (1 - Math.tanh(cov + cov^3 / 3 + cov^5 / 5))`.
- **Character breakdown:** `[correct, incorrect, extra, missed]`.

### 2.2 Worked Example Comparison (15s timed test)
Suppose target words are `"hello world"`, and user types in 15s (`0.25` min):
- Types `"hal"` -> Backspaces `'l'`, `'a'` -> types `"ello "` (word 1 complete: 5 correct chars + space = 6 chars, with 2 prior incorrect keystrokes `'a'`, `'l'`).
- Types `"wor"` when timer expires (partial correct word 2 = 3 chars).

| Metric | Monkeytype Expected | FizzType Current (`use-typing-keypress.ts` + `TypingScreen.tsx`) | Bug |
|---|---|---|---|
| `correct` chars | `6 + 3 = 9` (final state of word 1 + partial word 2) | `1 ('h') + 0 + 0 + 3 ('llo') + 1 (space) + 3 ('wor') = 8` — OR if user typed `'e'` then backspaced and retyped `'e'`, **infinitely higher** (`AUD-001`) | `charStats.correct` never decrements on backspace & counts partial wrong words |
| `wpm` | `roundTo2((9 / 5) / 0.25) = 7.20` | `Math.round((8 / 5) / 0.25) = 6` (or inflated if backspaced) | Integer rounding + wrong `correct` count (`AUD-002`) |
| `raw` | `roundTo2((9 / 5) / 0.25) = 7.20` | `totalCharsTyped = 10` (counts deleted `'a'`, `'l'` + space), `Math.round((10/5)/0.25) = 8` | Counts deleted keystrokes, omits wrong-word spaces (`AUD-003`) |
| `accuracy` | `8 / (8 + 2) = 80.00%` | `stats.correct / (correct + incorrect + extra)` — includes Space `+1` in numerator & denominator, excludes deleted `correct` inflation (`AUD-004`) | Space inflates accuracy, backspace inflates numerator |
| `consistency` | `kogasa(stdDev(bursts)/mean(bursts))` | `Math.round(100 * (1 - stdDev/mean))` (`AUD-005`) | Linear formula hits 0% at `cov >= 1`; not `kogasa` |

---

## 3. Detailed Audit Findings

### Critical

#### `AUD-001` — Typing scoring counts backspaced characters & credits wrong words
- **Category:** Scoring / Correctness
- **Location:** `client/src/modules/typing/hooks/use-typing-keypress.ts:72-139`
- **Evidence:** `handleUpdateKeyPress` increments `charStats.correct`, `incorrect`, or `extra` on every keypress. `handleBackspacePress` (`lines 98-109`) slices `typedWords` and decrements `currentIndex` without reversing `charStats` or `letterCount`. `handleSpacePress` (`line 127`) adds `+1` to `charStats.correct` when `typed === currentWord`, while letters typed inside an incorrect word stay in `charStats.correct`.
- **Impact:** Users can inflate WPM >500 and accuracy >99% by repeatedly typing a correct letter and pressing Backspace; wrong words still award net WPM.
- **Fix:** Replace cumulative counters with an immutable per-test event log + pure word/char evaluator matching Monkeytype's scoring rules.
- **Confidence:** Observed in code.

#### `AUD-025` — Express server is an unconfigured 12-line stub with request logging leak
- **Category:** Security / Architecture / Operations
- **Location:** `server/src/app.ts:1-12`
- **Evidence:** `app.get("/", (req, res) => { console.log(req); return res.status(200).json({ message: "done" }); }); app.listen(6969, ...);`.
- **Impact:** Logs full `IncomingMessage` (headers, cookies, auth headers, IPs) to stdout; ignores `PORT` in `.env`; has zero `/api/*` endpoints (`vercel.json` routes `/api/(.*)` to `server`), no DB connection, no auth, no validation, no CORS, no rate limits, no Helmet headers, no error middleware.
- **Fix:** Build modular Express app (`config`, `db`, `middleware`, `routes`, `controllers`, `services`, `models`), load validated env, remove `console.log(req)`, add `helmet`, `cors`, rate limiting, Zod validation, and graceful shutdown.
- **Confidence:** Reproduced (`timeout 2 ./node_modules/.bin/tsx src/app.ts` starts stub on `:6969`).

#### `AUD-031` — `server` `pnpm audit` reports 15 vulnerabilities (1 Critical, 6 High, 8 Moderate) and ignored build scripts
- **Category:** Security
- **Location:** `server/package.json`
- **Evidence:** `cd server && pnpm audit` exits `1` with 15 vulnerabilities: 1 critical (`mongodb >=3.3.3 <7.8.0` SRV validation bypass), 6 high (`zod <4.6.6`, `body-parser >=2.0.0 <2.4.0`, `mongoose` `sanitizeFilter`/prototype pollution `<9.11.4`), 8 moderate (`minimatch`, `mongoose <9.12.2`, `mongodb <7.9.0`). `pnpm` also reports `ERR_PNPM_IGNORED_BUILDS` for `bcrypt@6.0.0` and `esbuild@0.28.2`.
- **Impact:** Production server packages carry known critical/high CVEs, and `bcrypt` native bindings may fail to build cleanly without workspace build approval.
- **Fix:** Upgrade `mongoose`, `zod`, `express` (`body-parser`), configure root `pnpm-workspace.yaml` with `onlyBuiltDependencies`, and re-verify `pnpm audit`.
- **Confidence:** Reproduced (`pnpm audit` output captured).

---

### High

#### `AUD-002` — WPM/Raw/Acc rounded to integers instead of 2 decimals & partial word handling broken
- **Category:** Scoring
- **Location:** `client/src/modules/typing/components/TypingScreen.tsx:120-122, 150-161`
- **Evidence:** `Math.round(...)` is used for `finalWpm`, `finalRaw`, `accuracy`, `wpm`, `rawWpm`. Unfinished active word at test end in timed mode credits `charStats.correct` without checking prefix validity (`use-typing-keypress.ts:75-77`).
- **Impact:** Loses precision (Monkeytype stores 2 decimals and displays rounded or 2 decimals via `alwaysShowDecimalPlaces`) and disagrees with reference WPM at test end.
- **Fix:** Compute `roundTo2` in pure scoring module; credit `correctWord` on active final word only when `targetWord.startsWith(typedWord)` in timed/bailed-out mode.
- **Confidence:** Observed in code.

#### `AUD-003` — `rawWpm` counts raw keystrokes (including backspaces) and misses wrong-word spaces
- **Category:** Scoring
- **Location:** `client/src/modules/typing/components/TypingScreen.tsx:149, 158-161`, `use-typing-keypress.ts:72-81, 127`
- **Evidence:** `totalCharsTyped = stats.correct + stats.incorrect + stats.extra` where `stats.correct` is incremented on Space only when `isWordCorrect` (`line 127`), and deleted characters remain in `stats`.
- **Impact:** `raw` does not match Monkeytype's `allCorrect + incorrect + extra` over final word state.
- **Fix:** Derive `rawWpm` from final word character counts.
- **Confidence:** Observed in code.

#### `AUD-004` — Accuracy includes Space completions and miscounts backspace-fixed typos
- **Category:** Scoring
- **Location:** `client/src/modules/typing/hooks/use-typing-keypress.ts:72-81, 127`, `TypingScreen.tsx:150-153`
- **Evidence:** `handleSpacePress` increments `charStats.correct` (+1) on correct words, while `accuracy = stats.correct / (correct + incorrect + extra)`.
- **Impact:** Accuracy diverges from Monkeytype's `correctInputs / (correctInputs + incorrectInputs)`.
- **Fix:** Track input correctness per insert event (`correctInputs`, `incorrectInputs`) independently of final word character counts.
- **Confidence:** Observed in code.

#### `AUD-005` — Consistency formula uses linear `1 - stdDev/mean` instead of `kogasa`
- **Category:** Scoring
- **Location:** `client/src/modules/typing/components/TypingScreen.tsx:163-178`
- **Evidence:** Uses `Math.round(100 * (1 - stdDev / mean))` over `history.map(h => h.raw)` where `raw` is `(keysThisSec / 5) * 60` (`line 120`).
- **Impact:** Produces systematically different consistency percentages (clamping to 0% whenever `stdDev >= mean`) vs Monkeytype's `kogasa(stdDev / mean)`.
- **Fix:** Implement `kogasa(cov)` (`100 * (1 - Math.tanh(cov + cov**3/3 + cov**5/5))`) and `roundTo2`.
- **Confidence:** Observed in code.

#### `AUD-006` — Keypress handler lowercases all input, drops symbols, and intercepts Ctrl/Cmd shortcuts
- **Category:** Correctness / Input
- **Location:** `client/src/modules/typing/hooks/use-typing-keypress.ts:157-160`
- **Evidence:** `if (/^[a-zA-Z0-9.,'!?:;\-_/]$/.test(e.key)) { setCurrentKey(e.key); handleUpdateKeyPress(e.key.toLowerCase()); }` — no guard for `e.ctrlKey || e.metaKey || e.altKey`, `.toLowerCase()` strips case, and regex rejects `"`, `(`, `)`, `[`, `]`, `{`, `}`, `@`, `#`, `$`, `%`, `^`, `&`, `*`, `+`, `=`, `<`, `>`, `~`, `` ` ``, `\`, `|`, and Unicode letters. Uses `keydown` only, breaking mobile keyboards and IME composition.
- **Impact:** Uppercase/Caps Lock mistakes don't register as errors; punctuation/quotes/code/international languages cannot be typed; `Ctrl+C` / `Cmd+R` inject characters; mobile/IME input fails.
- **Fix:** Migrate to hidden `<textarea>`/`<input>` `beforeinput`/`input`/`composition*` pipeline preserving case, full Unicode/punctuation, modifier exclusions, `Ctrl+Backspace`, and mobile/IME support.
- **Confidence:** Observed in code.

#### `AUD-007` — Word list is static, unshuffled, and wraps mod 432 while DOM only renders 432 words
- **Category:** Correctness
- **Location:** `client/src/modules/typing/hooks/use-typing-keypress.ts:63, 113`, `client/src/modules/typing/components/TypingScreen.tsx:267, 459`
- **Evidence:** `sampleWords` (432 words, starting `"wats", "colonies"...`) is never shuffled; `currentWordIndex = wordCount.total % sampleWords.length` wraps at 432, whereas `TypingScreen.tsx:459` maps `sampleWords` once.
- **Impact:** Every test has identical words; typing >432 words in 120s/zen causes `wordRefs.current.get(432)` to be `undefined` and typed words become invisible.
- **Fix:** Implement dynamic shuffled word generator with infinite appending for `time`/`zen` and finite lists for `words`/`quote`/`custom`.
- **Confidence:** Observed in code.

#### `AUD-008` — Non-time modes (`words`, `quote`, `zen`, `custom`) and toggles (`punctuation`, `numbers`, `language`) are non-functional UI stubs
- **Category:** Feature Parity / Correctness
- **Location:** `client/src/modules/typing/components/ModeSelector.tsx`, `DurationSelector.tsx`, `FilterGroup.tsx`, `LanguageSelector.tsx`, `TypingScreen.tsx:108-212`
- **Evidence:** Changing `typingMode` still renders `DurationSelector` (`[15, 30, 60, 120]`) and runs a countdown timer. `filterGroup` is never read by word generation. `LanguageSelector` renders static `"english"` with no `onClick`. Tools icon in `DurationSelector.tsx:45-52` has no `onClick`.
- **Impact:** 4 of 5 test modes, both modifiers, custom duration, and language selection do nothing.
- **Fix:** Implement full word/quote/zen/custom generators, mode-specific sub-selectors/modals, punctuation/numbers injection, and language lists.
- **Confidence:** Observed in code.

#### `AUD-009` — Countdown timer uses drifting `setInterval(1000)` instead of monotonic `performance.now()`
- **Category:** Correctness
- **Location:** `client/src/modules/typing/components/TypingScreen.tsx:115-143`
- **Evidence:** `setInterval(..., 1000)` increments `elapsedSecondsRef.current += 1` and decrements `timeLeft`.
- **Impact:** Browser timer jitter, tab throttling, and frame delays cause inaccurate test duration and skewed per-second `history` buckets.
- **Fix:** Anchor test start/step/end to `performance.now()` (with `Date.now()` cross-check for anti-cheat).
- **Confidence:** Observed in code.

#### `AUD-010` — `Tab` immediately resets test instead of `Tab > Enter` or configurable `quickRestart`
- **Category:** UX / Correctness
- **Location:** `client/src/modules/typing/components/TypingScreen.tsx:242-246` vs `FooterKeys.tsx:10-13`
- **Evidence:** `TypingScreen` resets immediately on `Tab`, while `TypingResult.tsx:41-53` requires `Tab > Enter` and `FooterKeys` documents `tab > enter - restart test`. Global `Tab` capture also traps keyboard navigation on `/`.
- **Impact:** Accidental `Tab` wipes active test progress; keyboard-only navigation is blocked on `/`.
- **Fix:** Implement `quickRestart` setting (`off` = `Tab > Enter`, `tab`, `esc`, `enter`) and preserve keyboard accessibility.
- **Confidence:** Observed in code.

#### `AUD-011` — Catch-all route `<Route path="*" element={<Typing />} />` breaks 404 and hides unimplemented pages
- **Category:** Routing / UX
- **Location:** `client/src/App.tsx:69`, `navbar.items.ts:10-24`, `Navbar.tsx:76`, `ContactModal.tsx:99`
- **Evidence:** Navbar links to `/leaderboards`, `/about`, `/settings`, `/login`; `ContactModal` links to `/account-settings`. None exist in `App.tsx:65-78`, so `path="*"` silently renders `<Typing />`.
- **Impact:** Clicking any nav link (except home) or visiting an unknown URL stays on the typing test with a mismatched URL and no 404 feedback.
- **Fix:** Implement all pages/routes and add a dedicated `<Route path="*" element={<NotFoundPage />} />`.
- **Confidence:** Observed in code.

#### `AUD-012` — `t8008`, `t80sAfterDark`, and `t9009` themes cannot be selected or previewed
- **Category:** Correctness
- **Location:** `client/src/shared/context/theme.constant.ts:37-69`, `ThemeProvider.tsx:47-59`, `ThemeSwitchModal.tsx:125`
- **Evidence:** Object keys are `t8008`, `t80sAfterDark`, `t9009`, whereas `.id` values are `"8008"`, `"80sAfterDark"`, `"9009"`. `ThemeSwitchModal` calls `setTheme(theme.id)` -> `themes["8008"]` is `undefined` -> silently ignored.
- **Impact:** Three built-in themes never apply or preview.
- **Fix:** Align object keys with `id` (or look up by `id` consistently).
- **Confidence:** Observed in code.

#### `AUD-013` — Semantic color inversion in 10 themes makes typed text dimmer than untyped text
- **Category:** UX / Theme System
- **Location:** `client/src/shared/context/theme.constant.ts:246-366`, `App.tsx:60`, `use-typing-keypress.ts:33`
- **Evidence:** `App.tsx` sets root `color: primary`; `use-typing-keypress.ts` sets `valid = tertiary`. In `serikaDark`, `primary` is muted `#646669` and `tertiary` is bright `#D1D0C5`. In `catppuccinMocha`, `dracula`, `matrix`, `monokai`, `nord`, `oneDark`, `tokyoNight`, `solarizedDark`, `gruvboxDark`, and `minimalLight`, `primary` is bright text and `tertiary` is muted subtext.
- **Impact:** Untyped words appear bright and correctly typed letters turn dim/low-contrast on 10 of 31 themes.
- **Fix:** Adopt Monkeytype's explicit semantic color tokens (`--bg-color`, `--main-color`, `--caret-color`, `--sub-color`, `--sub-alt-color`, `--text-color`, `--error-color`, `--error-extra-color`, `--colorful-error-color`, `--colorful-error-extra-color`) across all themes.
- **Confidence:** Observed in code.

#### `AUD-014` — `Ctrl+Shift+P` opens `ThemeSwitchModal` instead of Command Line, and `Escape` does nothing
- **Category:** UX / Feature Parity
- **Location:** `client/src/shared/components/layout/footer/Footer.tsx:31-45`, `FooterKeys.tsx:15-24`
- **Evidence:** `Footer.tsx:39` toggles `setOpenTheme((prev) => !prev)` on `Ctrl/Cmd+Shift+P` and does not listen for `Escape`.
- **Impact:** Command line palette is missing despite being advertised in both `FooterKeys` and `TypingResult`.
- **Fix:** Build a full Command Line palette (`Esc` / `Ctrl+Shift+P`) covering themes, modes, durations, settings, navigation, and tags/presets.
- **Confidence:** Observed in code.

#### `AUD-026` — `server/tsconfig.json` has `"types": []` and no `build`/`typecheck`/`lint` scripts
- **Category:** Build / Tooling
- **Location:** `server/tsconfig.json:12`, `server/package.json:6-9`
- **Evidence:** `"types": []` disables `@types/node` resolution and `"jsx": "react-jsx"` is enabled; `"scripts"` only has `"start"` and a failing `"test"` stub.
- **Impact:** Server code using `process.env`, `Buffer`, or Node APIs fails `tsc`; production deployments (`vercel.json`) cannot compile `server/dist`.
- **Fix:** Set `"types": ["node"]`, configure `rootDir`/`outDir`, add `build`, `typecheck`, `lint`, `test` scripts, and configure root `pnpm-workspace.yaml`.
- **Confidence:** Observed in code.

#### `AUD-032` — `pnpm lint` fails with 11 ESLint errors and 1 warning
- **Category:** Tooling / Correctness
- **Location:** `client/src/modules/typing/components/TypingChart.tsx:377`, `TypingScreen.tsx:49,103,202,272,303`, `use-typing-keypress.ts:59`, `ThemeSwitchModal.tsx:52,81,200`
- **Evidence:** `cd client && pnpm lint` exited `1` with 11 errors (`react-hooks/refs`, `react-hooks/set-state-in-effect`, `no-useless-assignment`) and 1 warning (`react-hooks/exhaustive-deps`).
- **Impact:** CI/lint gate fails out of the box and React 19 hook rules are violated.
- **Fix:** Refactor ref reads/writes out of render, replace effect `setState` with derived state / event handlers, and remove unused assignments/deps.
- **Confidence:** Reproduced (`pnpm lint` output).

#### `AUD-033` — Per-keystroke full tree re-render and synchronous `getBoundingClientRect()` layout thrashing
- **Category:** Performance
- **Location:** `client/src/modules/typing/components/TypingScreen.tsx:305-350, 459-525`
- **Evidence:** Every keystroke changes `currentIndex` / `typedWords` state in `TypingScreen`, re-rendering all 432 words (~3,000 letter spans), then `useLayoutEffect` scans `wordRefs` reading `offsetTop` and calls `getBoundingClientRect()`.
- **Impact:** Causes elevated keystroke-to-paint latency and layout thrashing.
- **Fix:** Memoize word components / isolate active-word updates and minimize layout reads.
- **Confidence:** Observed in code.

---

### Medium

#### `AUD-015` — `TypingResult` toolbar buttons are mostly stubs/broken
- **Category:** Feature Parity / Correctness
- **Location:** `client/src/modules/typing/pages/TypingResult.tsx:226-300`
- **Evidence:** `Sign in to save your result` (`line 227`), `Stats breakdown` (`line 280`), and `Watch replay` (`line 291`) have no `onClick` handlers. `Next test` (`line 239`) and `Practice words` (`line 269`) both just call `onRestart`. Screenshot button (`line 303`) copies plain text instead of an image.
- **Impact:** Core result screen actions are non-functional.
- **Fix:** Wire `Sign in` -> `/login`, implement practice missed/slow words, words history toggle, replay player, and canvas/HTML-to-image screenshot export.
- **Confidence:** Observed in code.

#### `AUD-016` — `TypingResult` time formatting breaks for `>= 60s` and uses undefined Tailwind `accent` class
- **Category:** Correctness / Styling
- **Location:** `client/src/modules/typing/pages/TypingResult.tsx:81, 327`
- **Evidence:** Line 81 formats `` `00:00:${String(result.time).padStart(2, "0")} session` `` (renders `00:00:120 session` for 120s). Line 327 uses `text-accent border-accent`, whereas `client/src/index.css:3-11` defines `--color-theme-accent` (`text-theme-accent`), not `--color-accent`.
- **Impact:** Wrong session duration display for 60s/120s tests; `Tab` highlight on `<kbd>` fails to style properly.
- **Fix:** Format `hh:mm:ss` properly and use consistent `@theme` tokens.
- **Confidence:** Observed in code.

#### `AUD-017` — `TypingChart` hardcodes min Y-axis to 120 and pads missing seconds with `avgWpm`
- **Category:** Correctness / UX
- **Location:** `client/src/modules/typing/components/TypingChart.tsx:53-78, 82-88`
- **Evidence:** `Math.max(120, avgWpm, ...)` forces Y-axis max >= 120 even for slower typists. `normalizedData` fills missing seconds with `lastWpm` initialized to `avgWpm`.
- **Impact:** Misleading/squashed charts and fabricated points on missing seconds.
- **Fix:** Scale Y-axis to actual data (with `startGraphsAtZero` option) and do not fabricate `avgWpm` points.
- **Confidence:** Observed in code.

#### `AUD-018` — `Navbar` notifications bell has no handler and `Navbar` active link highlighting is disabled
- **Category:** UX / Feature Parity
- **Location:** `client/src/shared/components/layout/navbar/Navbar.tsx:42, 60-67`
- **Evidence:** Line 42 hardcodes `getItemColor(false, isHovered)` so active page never highlights in `Navbar`. Bell button (`lines 60-67`) has no `onClick` handler.
- **Impact:** Users get no active-route indicator and cannot open notifications/inbox.
- **Fix:** Highlight active route using `location.pathname` and wire bell button to Notifications/Alerts drawer or modal.
- **Confidence:** Observed in code.

#### `AUD-019` — `client/vite.config.ts` references missing SCSS files and `client/package.json` has unused heavy dependencies
- **Category:** Architecture / Bundle / Config
- **Location:** `client/vite.config.ts:19-28`, `client/package.json:13-24, 32`
- **Evidence:** `vite.config.ts` injects `@use "@/shared/styles/colors" as *;` and `@use "@/shared/styles/variables" as *;`, neither of which exists (nor is `sass` installed). `package.json` lists `antd`, `@reduxjs/toolkit`, `react-redux`, `axios`, `js-cookie`, none of which are imported anywhere in `client/src/`.
- **Impact:** Misleads contributors, triggers pnpm build-script warnings (`@reduxjs/toolkit`), and any `.scss` file would immediately fail the build.
- **Fix:** Remove dead SCSS config and unused dependencies.
- **Confidence:** Observed in code.

#### `AUD-020` — `TypingScreen` uses `window.addEventListener("keydown", ..., true)` capture phase and conflicts with modals/links
- **Category:** UX / Accessibility
- **Location:** `client/src/modules/typing/components/TypingScreen.tsx:221-260`
- **Evidence:** When `!isFocused`, capture listener calls `e.stopImmediatePropagation()` for any keydown outside `<input>`/`<textarea>`, swallowing browser shortcuts (`F5`, `Tab` focus movement, `Enter` on buttons, `Esc`).
- **Impact:** Breaks keyboard accessibility and browser shortcuts whenever the typing area is unfocused.
- **Fix:** Focus the hidden typing input cleanly and allow modifier shortcuts, `Escape`, and interactive controls to work.
- **Confidence:** Observed in code.

#### `AUD-021` — Legal & static pages have broken/inconsistent links and claims not matching the app
- **Category:** Content / UX
- **Location:** `client/src/modules/legal/pages/PrivacyPolicy.tsx:211-265`, `ContactModal.tsx:99, 232`, `footer.links.ts:27`, `README.md`
- **Evidence:** `PrivacyPolicy.tsx` describes Google Analytics and Sentry policies (neither is integrated). `ContactModal.tsx:232` links `https://x.com/VishnuThangaraj` whereas `footer.links.ts:27` links `https://x.com/im_vishnu_t`. `README.md` describes an unrelated MUI/Sass template.
- **Impact:** Confusing documentation and inaccurate legal disclosures.
- **Fix:** Align social handles, update `README.md` with real FizzType setup/commands, and keep Privacy Policy accurate.
- **Confidence:** Observed in code.

#### `AUD-022` — Interactive elements lack semantic `<button>` / ARIA modal attributes
- **Category:** Accessibility
- **Location:** `FocusOverlay.tsx:14-28`, `Logo.tsx:20`, `DurationSelector.tsx:45`, `LanguageSelector.tsx:6`, `ThemeSwitchModal.tsx:212`, `Navbar.tsx`, `TestReset.tsx`, `ContactModal.tsx`, `SupportModal.tsx`, `ChangeLogsModal.tsx`
- **Evidence:** Clickable `div`s lack native `<button>` semantics; icon-only buttons lack `aria-label` or `title`; modals lack `role="dialog"`, `aria-modal="true"`, and focus trapping.
- **Impact:** Screen readers and keyboard-only users cannot navigate controls or modals reliably.
- **Fix:** Use semantic `<button>` / `<a>` elements, `aria-label`s, `role="dialog"`, `aria-modal="true"`, and focus management.
- **Confidence:** Observed in code.

---

### Low

#### `AUD-023` — `seconday` typo property in theme types/constants and stale empty dirs/test artifact
- **Category:** Architecture / Cleanliness
- **Location:** `client/src/shared/context/theme.types.ts:5,17,30`, `theme.constant.ts`, `client/test-results/.last-run.json`
- **Evidence:** `seconday` is duplicated across every theme entry alongside `secondary`; empty directories and stale `test-results/.last-run.json` remain in the repo.
- **Impact:** Technical debt and developer confusion.
- **Fix:** Clean up `seconday` typo and stale `test-results/.last-run.json` / empty dirs as real tests are added.
- **Confidence:** Observed in code.

#### `AUD-024` — Duplicate `"default"` and `"serikaDark"` themes and `ThemeSwitchModal` checkmark collision
- **Category:** Correctness / Cleanliness
- **Location:** `client/src/shared/context/theme.constant.ts:4-36`, `ThemeSwitchModal.tsx:204-209`
- **Evidence:** `default` and `serikaDark` are identical (`name: "serika dark"`). `ThemeProvider` filters out `default`, while `ThemeSwitchModal` checks `theme.name.toLowerCase() === activeSelectedTheme.name.toLowerCase()`.
- **Impact:** Fragile theme identity matching; `themeId` stays `"default"` until user picks `"serikaDark"`.
- **Fix:** Use `"serika_dark"` as canonical default `themeId`.
- **Confidence:** Observed in code.

#### `AUD-027` — Uncleaned `setTimeout` focus/clipboard timers and unhandled clipboard rejections
- **Category:** Memory / Lifecycle
- **Location:** `client/src/shared/components/ui/modal/ThemeSwitchModal.tsx:59-61`, `ContactModal.tsx:49-51`, `TypingResult.tsx:75-77`
- **Evidence:** Uncleaned `setTimeout` calls in modal focus and clipboard toast; `navigator.clipboard.writeText` lacks `.catch()` rejection handling.
- **Impact:** Potential state update warnings after unmount or unhandled promise rejections if clipboard permission is denied.
- **Fix:** Store timer refs and clear on unmount; wrap clipboard writes in `try/catch`.
- **Confidence:** Observed in code.

#### `AUD-028` — Missing CI workflow, test suites, `.env.example`, and strict TypeScript config
- **Category:** Operations
- **Location:** Repository root, `client/tsconfig.app.json`, `server/`
- **Evidence:** No `.github/workflows/`, no `vitest` / `playwright` / `supertest` test files, no `.env.example`, and `client/tsconfig.app.json` omits `"strict": true`.
- **Impact:** No automated regression safety net for scoring math, API contracts, auth, or anti-cheat.
- **Fix:** Enable strict TypeScript and add Vitest + Testing Library + Supertest + MongoDB Memory Server + Playwright + GitHub Actions CI in Phase 2.
- **Confidence:** Observed in workspace.

#### `AUD-029` — `client/index.html` hardcodes `<div id="root" class="min-h-screen ">` and loads only Roboto Mono
- **Category:** UX / Parity
- **Location:** `client/index.html:10-18`
- **Evidence:** Only `Roboto Mono` Google Font is linked; no early theme background initialization to prevent white flash before React mounts.
- **Impact:** Flash of unstyled/white background on dark-theme load and missing font customization.
- **Fix:** Apply persisted theme bg early, support configurable fonts, and update document title dynamically.
- **Confidence:** Observed in code.

#### `AUD-030` — `favicon.svg` is an unrelated purple lightning bolt graphic and `icons.svg` is unused template code
- **Category:** Branding / Parity
- **Location:** `client/public/favicon.svg`, `client/public/icons.svg`
- **Evidence:** `favicon.svg` shows a purple/cyan lightning bolt; `public/icons.svg` contains unused `#bluesky-icon`, `#discord-icon`, `#documentation-icon`, `#github-icon`, `#social-icon`, `#x-icon` referencing `#aa3bff` and `#08060d` from a template.
- **Impact:** Favicon does not match FizzType's `BrandIcon` logo; unused template sprite remains in `public/`.
- **Fix:** Generate FizzType favicon matching `BrandIcon` and remove unused template `icons.svg`.
- **Confidence:** Observed in code.

---

## 4. Missing Platform Subsystems (Summary)

Beyond bugs in existing files, the following subsystems required for Monkeytype parity do not exist yet (tracked in `docs/PARITY_MATRIX.md`):
- **Client:** Word/language/quote/funbox/layout-emulator engines; sound synthesis; caret styles + pace caret; keymap; live WPM/acc/burst/timer styles; command line palette; shareable test-settings URLs; full `/settings` page (8 groups + custom theme + import/export); `/login` & auth state; `/account` (stats, PBs, activity calendar, streaks, XP, history charts, filters/presets, results table, CSV export); `/account-settings` (name, email, password, linked auth, blocked users, API keys, lbOptOut, reset/delete); `/leaderboards`; `/profile` & `/profile/:username`; `/friends`; notifications inbox; `/about`; 404 & error states.
- **Server:** Database models & indexes (Users, Results, Configs, Presets, Quotes, QuoteRatings, Reports, Connections/Friends, Notifications/Inbox, ApeKeys, PublicStats, Audit/Anticheat logs); Auth (email/password + Google OAuth + email verification + password reset); server-side result validation & anti-cheat; PBs & tag PBs; daily/all-time/weekly-XP leaderboards; XP & streaks; config/tags/presets sync; quote submission/rating/reporting; public API with API keys; rate limiting; moderation endpoints.
