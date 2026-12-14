# FizzType Parity Matrix (`docs/PARITY_MATRIX.md`)

**Reference:** `https://monkeytype.com` / `github.com/monkeytypegame/monkeytype`  
**Legend:**
- **Status:** `Done` | `Partial` | `Broken` | `Missing`
- **Reference Verification:**
  - `Verified (repo: <module/area>)` — verified via web search against `github.com/monkeytypegame/monkeytype` (`frontend/`, `backend/`, `packages/`).
  - `Unverified (browser unavailable)` — live browser inspection of `https://monkeytype.com` failed (`DevToolsActivePort` missing at `/home/vishnuthangaraj/.config/google-chrome/DevToolsActivePort`); visual layout nuances or fine-grained sub-options need live browser or screenshot verification.

---

## 1. Test Page (`/`)

| Feature / Sub-feature | Status | Verification | Audit IDs | Notes |
|---|---|---|---|---|
| **Mode: Time** (15 / 30 / 60 / 120 / custom) | Done | Verified (Phase 5 UI & E2E) | `AUD-008`, `AUD-009` | 15/30/60/120 + `CustomDurationModal` (`1h 30m` / `0` infinite) backed by `MonotonicTimer` |
| **Mode: Words** (10 / 25 / 50 / 100 / custom) | Done | Verified (Phase 5 UI & E2E) | `AUD-008` | 10/25/50/100 + `CustomWordsModal` + finite completion without extra word streaming |
| **Mode: Quote** (all / short / medium / long / thicc, search, favorite, submit, rate, report) | Partial | Verified (Phase 5 UI) | `AUD-008` | Length groups, `QuoteSearchModal`, and local favorites done; server submit/rate/report in Phase 10 |
| **Mode: Zen** | Done | Verified (Phase 5 UI) | `AUD-008` | Freeform typing + `Shift+Enter` completion |
| **Mode: Custom text** (modal, word/time/section limits, delimiter, saved texts, generator) | Done | Verified (Phase 5 UI & tests) | `AUD-008` | `CustomTextModal` (`simple`/`repeat`/`shuffle`/`random`, `|` delimiter, limits, local presets) |
| **Punctuation & Numbers toggles** | Done | Verified (Phase 5 UI & tests) | `AUD-008` | Connected to clean-room word/punctuation generator & immediate restart |
| **Languages** (english, english_1k/5k/10k/25k/450k, code languages, other languages) | Partial | Verified (Phase 5 UI & tests) | `AUD-008` | `LanguageModal` switches across `SUPPORTED_LANGUAGES`; additional corpus expansions optional |
| **Difficulty** (normal, expert, master) | Done | Verified (Phase 4 & 5 UI) | — | Normal, Expert, Master enforced in `TypingEngine` & selectable via Command Line / `TestModesNotice` |
| **Funbox modifiers** | Done | Verified (Phase 4 & 5 UI) | — | 27 funbox generators/transforms & visual modifiers reachable via Command Line |
| **Word generation & infinite scroll** | Done | Verified (Phase 4 & 5) | `AUD-007`, `AUD-033` | Clean-room lists, dynamic word streaming for time/infinite modes, O(1) memoized `<Word>` |
| **Caret styles** (off, default, block, outline, underline, etc.) | Done | Verified (`Caret.spec.tsx`) | — | All 8 caret styles (`off`, `default`, `block`, `outline`, `underline`, `carrot`, `banana`, `monkey`) |
| **Smooth caret** (off, slow, medium, fast) | Done | Verified (`Caret.spec.tsx`) | — | Supports `off`, `fast`, `medium`, `slow` transition speeds |
| **Pace caret** (off, average, pb, custom, etc.) | Done | Verified (`Caret.spec.tsx`) | — | `use-pace-caret` & `PaceCaret` advance monotonically at configured target WPM |
| **Live WPM / Accuracy / Burst / Timer styles** | Done | Verified (`LiveStats.spec.tsx`) | — | `timerStyle` (`off`/`bar`/`text`/`mini`/`flash_*`), live WPM/acc/burst, speed units, decimals |
| **Focus mode** (fade navbar/footer/selectors on typing start) | Done | Verified (Phase 5 UI) | — | Smoothly fades navbar/footer/selectors when typing starts |
| **Blind mode** | Done | Verified (Phase 5 UI) | — | Hides word/letter error highlights during active test; revealed in Result View |
| **Stop on error** (off, word, letter) & **Delete on error** | Done | Verified (Phase 4 & 5) | — | Enforced cleanly in `TypingEngine` |
| **Confidence mode** (off, on, max) | Done | Verified (Phase 4 & 5) | — | Locks backspace on previous or all words per config |
| **Freedom mode & strict space** | Done | Verified (Phase 4 & 5) | — | Supports backspace across words (`freedomMode`) and strict space blocking |
| **Extra & missed letters** | Done | Verified (Phase 4 & 5) | `AUD-001` | Exact Monkeytype character breakdown `[correct, incorrect, extra, missed]` |
| **Backspace across words & Ctrl+Backspace** | Done | Verified (`TypingArea.spec.tsx`) | `AUD-006` | Supports backspace across words & `Ctrl/Alt/Meta+Backspace` word delete |
| **Restart & next-test shortcuts** (`Tab > Enter`, `quickRestart`: off/esc/tab/enter) | Done | Verified (`TypingArea.spec.tsx`) | `AUD-010` | Enforces `quickRestart` config (`Tab > Enter` when `off`) |
| **Caps Lock warning** | Done | Verified (Phase 5 UI) | `AUD-006` | `WordsInput` preserves exact case without forcing lowercase |
| **Out-of-focus overlay** | Done | Verified (Phase 5 UI) | `AUD-020` | Dismissible button overlay without capture-phase shortcut blocking |
| **IME & composition input / mobile keyboards** | Done | Verified (`TypingArea.spec.tsx`) | `AUD-006` | Hidden `<textarea id="wordsInput">` with `beforeinput`, `input`, and `composition*` events + `CompositionDisplay` |
| **Command line palette** (`Esc` / `Ctrl+Shift+P` reaching every setting) | Done | Verified (`CommandLineModal.spec.tsx`) | `AUD-014` | Full hierarchical + flat searchable Command Line (`Esc` & `Ctrl+Shift+P`) with live theme preview |
| **Shareable test-settings links** (`?testSettings=...`) | Done | Verified (`url-actions.spec.ts`) | — | Base64URL + schema validation (`encodeTestSettings`/`decodeTestSettings`) + `ShareTestSettingsModal` |
| **Live visual layout parity** (spacing, typography, animations) | Partial | Unverified (external browser check blocked in audit) | — | Verified against FizzType headless Chromium E2E; Monkeytype live visual polish ongoing |

---

## 2. Result View

| Feature / Sub-feature | Status | Verification | Audit IDs | Notes |
|---|---|---|---|---|
| **Primary stats (WPM, accuracy)** | Done | Verified (Phase 4 & 5) | `AUD-001`, `AUD-002`, `AUD-004` | Exact Monkeytype formulas, decimal/rounded formatting, and `EventLog` replay scoring |
| **Secondary stats (test type, raw, chars, consistency, time)** | Done | Verified (`TypingResult.spec.tsx`) | `AUD-003`, `AUD-005`, `AUD-016` | Exact `raw`, `kogasa` consistency, and `hh:mm:ss` session formatting |
| **Per-second chart (WPM, raw/burst, errors, hover tooltip)** | Done | Verified (`TypingResult.spec.tsx`) | `AUD-017` | Natural Y-axis scaling (`startGraphsAtZero`), no fabricated `avgWpm` padding |
| **Input history (words history + corrected/missed highlight)** | Done | Verified (`TypingResult.spec.tsx`) | `AUD-015` | `ResultWordsHistory` shows per-word typed vs target diffs and missed count |
| **Watch replay** | Done | Verified (`TypingResult.spec.tsx`) | `AUD-015` | `ResultReplay` plays recorded `EventLog` keystrokes at `0.5x`/`1x`/`2x` with scrubber |
| **Practice missed / slow words** | Done | Verified (`TypingResult.spec.tsx`) | `AUD-015` | `PracticeWordsModal` launches custom test with missed and/or slowest words |
| **Personal-best marker & crown/confetti** | Partial | Verified (UI badge ready) | — | Result View supports `isPb` crown badge; backend PB calculation arrives in Phase 7/9 |
| **Screenshot export (image) & copy** | Done | Verified (`screenshot.ts`) | `AUD-015` | Canvas PNG export with `ClipboardItem` image copy and PNG download fallback |
| **Result tags selector & sign-in prompt** | Partial | Verified (`TypingResult.spec.tsx`) | `AUD-015` | `"Sign in to save your result"` persists result and navigates to `/login`; tags CRUD in Phase 8 |
| **Result saving & invalidation notices** (too short, AFK, repeated, failed) | Partial | Verified (UI banner done) | — | Client invalidation banner renders `tooShort`/`failed` (`failReason`); server saving arrives in Phase 7 |

---

## 3. Settings Page (`/settings`)

| Feature / Sub-feature | Status | Verification | Audit IDs | Notes |
|---|---|---|---|---|
| **Settings route & page shell** (quick nav, collapsible sections, search) | Done | Verified (`SettingsPage.spec.tsx`, `settings-flow.spec.ts`) | `AUD-011` | `/settings` implemented with `QuickNav`, `SettingsSearch`, collapsible `SettingSection`s, and `?scrollTo=` |
| **Behavior group** (tags, presets, difficulty, quickRestart, repeatQuotes, blindMode, minSpeed/Acc/Burst, language, funbox, etc.) | Done (settings; server tags/presets in Phase 8) | Verified (`SettingsPage.spec.tsx`) | — | All behavior config settings editable & persisted in `localStorage` |
| **Input group** (freedomMode, strictSpace, oppositeShiftMode, stopOnError, confidenceMode, quickEnd, indicateTypos, hideExtraLetters, lazyMode, layout, etc.) | Done | Verified (`SettingsPage.spec.tsx`) | — | All input settings editable, persisted, and enforced |
| **Sound group** (soundVolume, click sound packs, error sound, time warning) | Done | Verified (`audio-synth.spec.ts`) | — | Clean-room Web Audio synthesizer (`26` click profiles, `4` error profiles, time warning chimes) |
| **Caret group** (smoothCaret, caretStyle, paceCaret, repeatedPace, paceCaretStyle) | Done | Verified (`Caret.spec.tsx`, `SettingsPage.spec.tsx`) | — | All caret & pace caret settings configurable on `/settings` & Command Line |
| **Appearance group** (timerStyle/Color/Opacity, liveStats styles, highlightMode, tapeMode, smoothLineScroll, showAllLines, decimals, speedUnit, startGraphsAtZero, maxLineWidth, fontSize, fontFamily, keymap) | Done | Verified (`fonts.spec.ts`, `TestKeymap.spec.tsx`, `SettingsPage.spec.tsx`) | `AUD-029` | All appearance settings configurable; Google Fonts lazy loader & dark pre-paint boot active |
| **Theme group** (flipTestColors, colorfulMode, customBackground, autoSwitchTheme, randomTheme, preset themes, custom theme editor, favorite themes) | Done | Verified (`themes.spec.tsx`, `SettingsPage.spec.tsx`) | `AUD-012`, `AUD-013`, `AUD-024` | 32 semantic 10-token themes, `CustomThemeEditor` + `?customTheme=`, favorites, auto-switch, random theme, safe HTTPS background + filters |
| **Hide elements group** (showKeyTips, showOutOfFocusWarning, capsLockWarning, showAverage, showPb) | Done | Verified (`SettingsPage.spec.tsx`) | — | Wired across Test page, Result page, and Footer (ads excluded per prompt) |
| **Danger zone group** (import/export JSON config, reset settings) | Done | Verified (`ConfigProvider.spec.tsx`, `SettingsPage.spec.tsx`) | — | Schema-validated JSON import/export & modal-confirmed reset |
| **Keyboard layout emulation & keymap display** | Done | Verified (`layout-emulator.spec.ts`, `TestKeymap.spec.tsx`) | — | 9 layout emulators + `oppositeShiftMode` + 7 visual `TestKeymap` styles |
| **Tags & Presets CRUD** | Missing | Verified (repo: `backend/src/api/controllers/user.ts`) | — | Scoped to Phase 8 |

---

## 4. Account, Auth & Account Settings

| Feature / Sub-feature | Status | Verification | Audit IDs | Notes |
|---|---|---|---|---|
| **Login & Register page (`/login`)** (email/password, validation) | Missing | Verified (repo: `frontend/src/ts/pages`) | `AUD-011` | Navbar user icon navigates to `/login`, which falls through to `<Typing />` |
| **Google OAuth sign-in** | Missing | Unverified (browser unavailable) | — | Not implemented |
| **Email verification & Password reset** | Missing | Verified (repo: `backend/src/api/controllers/user.ts`) | — | Not implemented |
| **Account Page (`/account`)** (summary stats, typing time, tests started/completed, level/XP bar, streaks) | Missing | Verified (repo: `frontend/src/ts/pages`, `backend/src/dal/user.ts`) | — | Not implemented |
| **Personal Bests tables** (time 15/30/60/120 & words 10/25/50/100 + all PBs modal) | Missing | Verified (repo: `backend/src/dal/user.ts`) | — | Not implemented |
| **Account charts & Activity calendar** (history chart, histogram, daily activity chart) | Missing | Unverified (browser unavailable) | — | Not implemented |
| **Result filters & Filter presets** | Missing | Unverified (browser unavailable) | — | Not implemented |
| **Results table & CSV export** | Missing | Unverified (browser unavailable) | — | Not implemented |
| **Account Settings (`/account-settings`)** (update name, email, password, linked sign-ins, blocked users, API keys, opt out of leaderboards, reset account, delete account) | Missing | Verified (repo: `backend/src/middlewares/auth.ts`, `api`) | `AUD-011` | `ContactModal` links `/account-settings`, which falls through to `<Typing />` |

---

## 5. Community, Community Subpages & Static Pages

| Feature / Sub-feature | Status | Verification | Audit IDs | Notes |
|---|---|---|---|---|
| **Leaderboards (`/leaderboards`)** (all-time 15s/60s, daily, weekly XP; language/friends filters, paging, own rank) | Missing | Verified (repo: `backend/src/dal/leaderboards.ts`) | `AUD-011` | Navbar crown icon links `/leaderboards`, falls through to `<Typing />` |
| **Public Profile (`/profile` search & `/profile/:username`)** (profile card, edit bio/keyboard/socials, badges, PBs, activity calendar) | Missing | Unverified (browser unavailable) | — | Not implemented |
| **Friends (`/friends`) & Friend Requests** | Missing | Unverified (browser unavailable) | — | Not implemented |
| **User Blocking & User Reporting** | Missing | Unverified (browser unavailable) | — | Not implemented |
| **Notifications / Alerts Inbox** (navbar bell, announcements/PSAs, friend requests, inbox) | Missing | Unverified (browser unavailable) | `AUD-018` | Bell button in `Navbar.tsx:60` has no click handler |
| **About page (`/about`)** (description, live global stats, speed histogram, credits/contributors) | Missing | Unverified (browser unavailable) | `AUD-011` | Navbar info icon links `/about`, falls through to `<Typing />` |
| **Contact & Support modals** | Done (brand-adapted) | Verified (in FizzType source) | `AUD-021`, `AUD-022` | Implemented with FizzType links; minor Twitter handle mismatch & modal a11y gaps |
| **Legal pages** (`/terms-of-service`, `/privacy-policy`, `/security-policy`) | Partial | Verified (in FizzType source) | `AUD-021` | Implemented with FizzType branding; PrivacyPolicy mentions unused GA/Sentry |
| **Footer, Version & Changelog modal** | Done | Verified (`CommandLineModal.spec.tsx`) | `AUD-014` | Theme button opens `ThemeSwitchModal`; `Esc` & `Ctrl+Shift+P` open full `CommandLineModal` |
| **404 & Error states** | Done | Verified (`app.smoke.spec.tsx`, `typing-flow.spec.ts`) | `AUD-011` | Unknown routes render themed `NotFoundPage` (404); `/settings`, `/leaderboards`, `/about`, `/login`, `/account` have route placeholders until Phases 6–11 |

---

## 6. Server & API (`server/`)

| Feature / Sub-feature | Status | Verification | Audit IDs | Notes |
|---|---|---|---|---|
| **Core Express server, env config, DB connection, logging, healthcheck** | Done | Verified (`server/src/app.ts`, `db.ts`, `models/`, `middleware/`) | `AUD-025`, `AUD-026`, `AUD-031` | Modular Express 5 app, Zod env, redacted Pino logger, MongoDB + 13 models, rate limiter, `/api/v1/health` |
| **Auth & sessions** (register, login, Google OAuth, JWT/session verification, email verify, password reset) | Missing | Verified (repo: `backend/src/middlewares/auth.ts`) | `AUD-025` | Not implemented |
| **Result submission, server-side validation & anti-cheat** | Missing | Verified (repo: `backend/src/api/controllers/result.ts`, `anticheat`) | `AUD-025` | Not implemented |
| **Personal Bests (mode + tag PBs)** | Missing | Verified (repo: `backend/src/dal/user.ts`) | — | Not implemented |
| **Leaderboards** (all-time, daily, weekly XP, friends filter, rank lookup) | Missing | Verified (repo: `backend/src/dal/leaderboards.ts`) | — | Not implemented |
| **XP & Streaks** | Missing | Verified (repo: `backend/src/api/controllers/result.ts`, `dal/user.ts`) | — | Not implemented |
| **Config, Tags & Presets sync** | Missing | Verified (repo: `backend/src/api/controllers/user.ts`) | — | Not implemented |
| **Quotes API** (get, submit, approve/mod, rate, report) | Missing | Verified (repo: `backend/src/`) | — | Not implemented |
| **Friends / Connections & Notifications / Inbox** | Missing | Verified (repo: `backend/src/`) | — | Not implemented |
| **Public API with API Keys** (`ApeKey` auth, rate-limited stats/results/PBs) | Missing | Verified (repo: `backend/src/middlewares/auth.ts`) | — | Not implemented |
| **Rate limiting & Moderation tools** (admin endpoints, user reports, quote approval, banning) | Missing | Verified (repo: `backend/src/`) | — | Not implemented |
