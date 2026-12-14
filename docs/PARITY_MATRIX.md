# FizzType Parity Matrix (`docs/PARITY_MATRIX.md`)

**Reference:** `https://monkeytype.com` / `github.com/monkeytypegame/monkeytype`  
**Legend:**
- **Status:** `Done` | `Partial` | `Broken` | `Missing`
- **Reference Verification:**
  - `Verified (source: <path>)` — verified directly in `monkeytypegame/monkeytype` repository (`frontend/`, `backend/`, `packages/`).
  - `Unverified (browser unavailable)` — requires live browser visual/runtime verification (Chrome DevTools MCP failed with `DevToolsActivePort` ENOENT).

---

## 1. Test Page (`/`)

| Feature / Sub-feature | Status | Verification | Audit IDs | Notes |
|---|---|---|---|---|
| **Mode: Time** (15 / 30 / 60 / 120 / custom) | Partial | Verified (`packages/schemas/src/configs.ts:373,416`, `CustomTestDurationModal.tsx`) | `AUD-008`, `AUD-009` | 15/30/60/120 buttons work; custom duration tool icon has no click handler; timer uses drifting `setInterval` |
| **Mode: Words** (10 / 25 / 50 / 100 / custom) | Broken | Verified (`frontend/src/ts/components/pages/test/TestConfig.tsx`, `CustomWordAmountModal.tsx`) | `AUD-008` | Mode button highlights `words`, but TypingScreen still shows time selector & runs countdown timer |
| **Mode: Quote** (all / short / medium / long / thicc, search, favorite, submit, rate, report) | Broken | Verified (`configs.ts:14-36`, `QuoteSearchModal.tsx`, `QuoteSubmitModal.tsx`, `QuoteRateModal.tsx`, `QuoteReportModal.tsx`) | `AUD-008` | Mode button exists only; no quotes data, length selector, search, favorite, submit, rate, or report |
| **Mode: Zen** | Broken | Verified (`frontend/src/ts/test/engine/test-logic.ts`, `stats.ts:76`) | `AUD-008` | Mode button exists only; no open-ended typing / Shift+Enter or bailout finish |
| **Mode: Custom text** (custom text modal, word/time/section limits, delimiter, saved texts, generator) | Broken | Verified (`CustomTextModal.tsx`, `SavedTextsModal.tsx`, `CustomGeneratorModal.tsx`) | `AUD-008` | Mode button exists only; no custom text editor or saved texts |
| **Punctuation & Numbers toggles** | Broken | Verified (`configs.ts:413-414`, `english-punctuation.ts`, `words-generator.ts`) | `AUD-008` | UI toggles update context array, ignored by `sampleWords` |
| **Languages** (english, english_1k/5k/10k/25k/450k, code languages, other languages) | Broken | Verified (`packages/schemas/src/languages.ts`, `LanguageSelector` / `Commandline`) | `AUD-008` | Static `"english"` label with no picker or language word lists |
| **Difficulty** (normal, expert, master) | Missing | Verified (`packages/schemas/src/shared.ts`, `configs.ts:281,423`) | — | No fail-on-error-word (expert) or fail-on-any-error (master) |
| **Funbox modifiers** (e.g. mirror, memory, read_ahead, layoutfluid, weakspot, etc.) | Missing | Verified (`packages/funbox/src/list.ts`, `configs.ts:304-357`) | — | 48 funbox modes in reference; none in FizzType |
| **Word generation & infinite scroll** | Broken | Verified (`words-generator.ts`, `words-layout.ts`) | `AUD-007`, `AUD-033` | Fixed unshuffled 432-word list; wraps index mod 432 while DOM stops at 432 |
| **Caret styles** (off, default, block, outline, underline, carrot, banana, monkey) | Partial | Verified (`configs.ts:39-49`, `test/caret.ts`) | — | Only smooth slim bar (`default`) implemented |
| **Smooth caret** (off, slow, medium, fast) | Partial | Verified (`configs.ts:8-9,463`) | — | Hardcoded 100ms transition; no speed setting |
| **Pace caret** (off, average, pb, tagPb, last, custom, daily + style + repeated) | Missing | Verified (`configs.ts:182-191,465-468`, `pace-caret.ts`) | — | Not implemented |
| **Live WPM / Accuracy / Burst / Timer styles** (off, text, mini, bar, flash_text, flash_mini, color, opacity) | Partial | Verified (`configs.ts:60-90,471-476`, `live-stats/`) | — | Only basic `MM:SS` timer shown; no live WPM/acc/burst or bar/mini styles |
| **Focus mode** (fade navbar/footer/selectors on typing start) | Partial | Verified (`TestPage.tsx`, `App.tsx:33-38`, `Typing.tsx:22-39`) | — | Fades navbar/footer/selectors on start; lacks FocusModeExit / strict styling |
| **Blind mode** | Missing | Verified (`configs.ts:427`) | — | No blind mode hiding error highlights until result |
| **Stop on error** (off, word, letter) & **Delete on error** | Missing | Verified (`configs.ts:92-102,445-446`) | — | Not implemented |
| **Confidence mode** (off, on, max) | Missing | Verified (`configs.ts:51-52,447`) | — | Cannot lock backspace on previous/current word |
| **Freedom mode & strict space** | Missing | Verified (`configs.ts:442-443`) | — | Cannot backspace to previous words; space on empty word ignored |
| **Extra & missed letters** | Partial | Verified (`packages/event-log/src/chars.ts`, `TypingScreen.tsx:507-522`) | `AUD-001` | Extra letters render (up to 10); missed letters only counted on Space, not scored accurately |
| **Backspace across words & Ctrl+Backspace** | Missing | Verified (`words-generator.ts`, `test-logic.ts`) | `AUD-006` | Backspace stops at `currentIndex === 0`; `Ctrl+Backspace` deletes 1 char |
| **Restart & next-test shortcuts** (`Tab > Enter`, `quickRestart`: off/esc/tab/enter) | Broken | Verified (`configs.ts:11-12,424`, `quick-restart.ts`) | `AUD-010` | `TypingScreen` resets on single `Tab`; `FooterKeys` & `TypingResult` say `Tab > Enter` |
| **Caps Lock warning** | Partial | Verified (`CapsWarning.tsx`, `CapsLockDetector.tsx`, `use-typing-caps.ts`) | `AUD-006` | Indicator toggles, but keypress handler `.toLowerCase()` hides Caps Lock typing errors |
| **Out-of-focus overlay** | Partial | Verified (`OutOfFocusWarning.tsx`, `FocusOverlay.tsx`, `TypingScreen.tsx:78-85`) | `AUD-020` | Shows after 15s inactivity; capture listener blocks shortcuts & `Tab` accessibility |
| **IME & composition input / mobile keyboards** | Missing | Verified (`WordsInput.tsx`, `CompositionDisplay.tsx`, `configs.ts:57-58`) | `AUD-006` | `window` `keydown` only; no hidden input/composition events or mobile virtual keyboard support |
| **Command line palette** (`Esc` / `Ctrl+Shift+P` reaching every setting) | Missing | Verified (`commandline/lists.ts`, `CommandlineModal.tsx`) | `AUD-014` | `Ctrl+Shift+P` opens Theme modal only; `Escape` opens nothing |
| **Shareable test-settings links** (`?testSettings=...`) | Missing | Verified (`url-actions/apply.ts`, `ShareTestSettings.tsx`) | — | Not implemented |
| **Live visual layout parity** (spacing, typography, animations) | Partial | Unverified (browser unavailable) | — | Needs Chrome visual check against live site |

---

## 2. Result View

| Feature / Sub-feature | Status | Verification | Audit IDs | Notes |
|---|---|---|---|---|
| **Primary stats (WPM, accuracy)** | Broken | Verified (`ResultMainStats.tsx`, `stats.ts:1021,1025`) | `AUD-001`, `AUD-002`, `AUD-004` | Layout matches, but WPM/acc formulas & integer rounding are wrong |
| **Secondary stats (test type, raw, chars, consistency, time)** | Broken | Verified (`ResultSecondaryStats.tsx`, `stats.ts:1020-1036`) | `AUD-003`, `AUD-005`, `AUD-016` | Wrong `raw` and `consistency` math; session time breaks at `>=60s` |
| **Per-second chart (WPM, raw/burst, errors, hover tooltip)** | Partial | Verified (`ResultChart.tsx`, `TypingChart.tsx`) | `AUD-017` | SVG chart renders, but pads missing seconds with `avgWpm` and hardcodes min Y-max 120 |
| **Input history (words history + corrected/missed highlight)** | Missing | Verified (`ResultWordsHistory.tsx`, `configs.ts:428`) | `AUD-015` | Stats breakdown (`faBars`) button has no `onClick` |
| **Watch replay** | Missing | Verified (`ResultReplay.tsx`, `result/replay.ts`) | `AUD-015` | Replay button (`faBackwardStep`) has no `onClick` |
| **Practice missed / slow words** | Missing | Verified (`PractiseWordsModal.tsx`, `practise-words.ts`) | `AUD-015` | Practice button (`faTriangleExclamation`) just calls `onRestart` |
| **Personal-best marker & crown/confetti** | Missing | Verified (`result-pb.ts`, `confetti.ts`, `ResultMainStats.tsx`) | — | No PB tracking or crown indicator |
| **Screenshot export (image) & copy** | Partial | Verified (`test/screenshot.ts`, `utils/screenshot.ts`) | `AUD-015` | Image button copies plain text only, no PNG/canvas screenshot |
| **Result tags selector & sign-in prompt** | Broken | Verified (`EditResultTagsModal.tsx`, `TypingResult.tsx:226-233`) | `AUD-015` | Sign-in button has no `onClick`; no tags UI |
| **Result saving & invalidation notices** (too short, AFK, repeated, failed) | Missing | Verified (`result-data.ts:33-42`, `result-save-failure.ts`) | — | Not implemented |

---

## 3. Settings Page (`/settings`)

| Feature / Sub-feature | Status | Verification | Audit IDs | Notes |
|---|---|---|---|---|
| **Settings route & page shell** (quick nav, collapsible sections, search) | Missing | Verified (`SettingsPage.tsx:47-346`, `SettingsSearch.tsx`, `QuickNav.tsx`) | `AUD-011` | `/settings` falls through to `<Typing />` |
| **Behavior group** (tags, presets, resultSaving, difficulty, quickRestart, repeatQuotes, blindMode, alwaysShowWordsHistory, singleListCommandLine, minSpeed, minAcc, minBurst, britishEnglish, language, funbox, customLayoutfluid, customPolyglot) | Missing | Verified (`SettingsPage.tsx:69-89`) | — | None implemented |
| **Input group** (freedomMode, strictSpace, oppositeShiftMode, stopOnError, deleteOnError, confidenceMode, quickEnd, indicateTypos, compositionDisplay, hideExtraLetters, lazyMode, layout, codeUnindentOnBackspace) | Missing | Verified (`SettingsPage.tsx:90-104`) | — | None implemented |
| **Sound group** (soundVolume, playSoundOnClick packs, playSoundOnError, playTimeWarning) | Missing | Verified (`SettingsPage.tsx:106-132`, `audio/`) | — | `change-logs.ts` claims sound engine in v0.0.1, but zero audio code exists |
| **Caret group** (smoothCaret, caretStyle, paceCaret, repeatedPace, paceCaretStyle) | Missing | Verified (`SettingsPage.tsx:133-139`) | — | Not implemented |
| **Appearance group** (timerStyle/Color/Opacity, liveSpeed/Acc/BurstStyle, highlightMode, typedEffect, tapeMode/Margin, smoothLineScroll, showAllLines, alwaysShowDecimalPlaces, typingSpeedUnit, startGraphsAtZero, maxLineWidth, fontSize, fontFamily, keymapMode/Layout/Style/Legend/Keys/Size) | Missing | Verified (`SettingsPage.tsx:141-168`) | — | Not implemented |
| **Theme group** (flipTestColors, colorfulMode, customBackground + filters, autoSwitchTheme, randomTheme, preset themes, custom theme editor, favorite themes) | Partial | Verified (`SettingsPage.tsx:169-179`, `ThemeSwitchModal.tsx`, `theme.constant.ts`) | `AUD-012`, `AUD-013`, `AUD-024` | 31 preset themes in modal; 3 broken by ID mismatch (`AUD-012`), 10 inverted (`AUD-013`), no custom theme or settings group |
| **Hide elements group** (showKeyTips, showOutOfFocusWarning, capsLockWarning, showAverage, showPb) | Missing | Verified (`SettingsPage.tsx:181-187`) | — | Not implemented (ads excluded per prompt) |
| **Danger zone group** (import/export JSON config, reset settings) | Missing | Verified (`SettingsPage.tsx:188-264`, `ImportExport.tsx`) | — | Not implemented |
| **Keyboard layout emulation & keymap display** | Missing | Verified (`layout-emulator.ts`, `TestKeymap.tsx`, `constants/layouts.ts`) | — | Not implemented |
| **Tags & Presets CRUD** | Missing | Verified (`custom-setting/Tags.tsx`, `Presets.tsx`, `backend/src/api/routes/presets.ts`) | — | Not implemented |

---

## 4. Account, Auth & Account Settings

| Feature / Sub-feature | Status | Verification | Audit IDs | Notes |
|---|---|---|---|---|
| **Login & Register page (`/login`)** (email/password, validation, Captcha decision pending) | Missing | Verified (`LoginPage.tsx`, `Login.tsx`, `Register.tsx`, `routes.ts:306-316`) | `AUD-011` | Navbar user icon navigates to `/login`, which falls through to `<Typing />` |
| **Google OAuth sign-in** | Missing | Verified (`auth/providers/`, `Login.tsx`) | — | Not implemented (provider config question in `QUESTIONS.md`) |
| **Email verification & Password reset** | Missing | Verified (`ForgotPasswordModal.tsx`, `VerifyNotice.tsx`, `backend/src/api/routes/users.ts`) | — | Not implemented |
| **Account Page (`/account`)** (summary stats, typing time, tests started/completed, level/XP bar, streaks) | Missing | Verified (`AccountPage.tsx`, `TestStats.tsx`, `MyProfile.tsx`) | — | Not implemented |
| **Personal Bests tables** (time 15/30/60/120 & words 10/25/50/100 + all PBs modal) | Missing | Verified (`PbTablesModal.tsx`, `backend/src/dal/user.ts`) | — | Not implemented |
| **Account charts & Activity calendar** (history chart, histogram, daily activity chart) | Missing | Verified (`HistoryChart.tsx`, `HistogramChart.tsx`, `DailyActivityChart.tsx`, `ActivityCalendar.tsx`) | — | Not implemented |
| **Result filters & Filter presets** | Missing | Verified (`Filters.tsx`, `result-filter-presets.ts`) | — | Not implemented |
| **Results table & CSV export** | Missing | Verified (`Table.tsx`, `account/utils.ts`) | — | Not implemented |
| **Account Settings (`/account-settings`)** (update name, email, password, linked sign-ins, blocked users, API keys, opt out of leaderboards, reset account, delete account) | Missing | Verified (`AccountSettingsPage.tsx`, `AccountTab.tsx`, `AuthenticationTab.tsx`, `BlockedUsersTab.tsx`, `ApeKeysTab.tsx`, `DangerZoneTab.tsx`) | `AUD-011` | `ContactModal` links `/account-settings`, which falls through to `<Typing />` |

---

## 5. Community, Community Subpages & Static Pages

| Feature / Sub-feature | Status | Verification | Audit IDs | Notes |
|---|---|---|---|---|
| **Leaderboards (`/leaderboards`)** (all-time 15s/60s, daily, weekly XP; language/friends filters, paging, own rank) | Missing | Verified (`LeaderboardPage.tsx`, `backend/src/api/routes/leaderboards.ts`) | `AUD-011` | Navbar crown icon links `/leaderboards`, falls through to `<Typing />` |
| **Public Profile (`/profile` search & `/profile/:username`)** (profile card, edit bio/keyboard/socials, badges, PBs, activity calendar) | Missing | Verified (`ProfilePage.tsx`, `ProfileSearchPage.tsx`, `UserProfile.tsx`) | — | Not implemented |
| **Friends (`/friends`) & Friend Requests** | Missing | Verified (`FriendsPage.tsx`, `backend/src/api/routes/connections.ts`) | — | Not implemented |
| **User Blocking & User Reporting** | Missing | Verified (`BlockedUsersTab.tsx`, `UserReportModal.tsx`, `users.ts`) | — | Not implemented |
| **Notifications / Alerts Inbox** (navbar bell, announcements/PSAs, friend requests, inbox) | Missing | Verified (`AlertsModal.tsx`, `Inbox.tsx`, `Psas.tsx`, `NotificationHistory.tsx`) | `AUD-018` | Bell button in `Navbar.tsx:60` has no click handler |
| **About page (`/about`)** (description, live global stats, speed histogram, credits/contributors) | Missing | Verified (`AboutPage.tsx`, `routes.ts:284-296`) | `AUD-011` | Navbar info icon links `/about`, falls through to `<Typing />` |
| **Contact & Support modals** | Done (brand-adapted) | Verified (`ContactModal.tsx`, `SupportModal.tsx`) | `AUD-021`, `AUD-022` | Implemented with FizzType links; minor Twitter handle mismatch & modal a11y gaps |
| **Legal pages** (`/terms-of-service`, `/privacy-policy`, `/security-policy`) | Partial | Verified (`PrivacyPolicy.tsx`, `Security.tsx`, `TermsOfService.tsx`) | `AUD-021` | Implemented with FizzType branding; PrivacyPolicy mentions unused GA/Sentry |
| **Footer, Version & Changelog modal** | Partial | Verified (`Footer.tsx`, `ChangeLogsModal.tsx`) | `AUD-014` | Works, except `Ctrl+Shift+P` opens theme modal instead of command line |
| **404 & Error states** | Missing | Verified (`404Page.tsx`, `LoadingErrorPage.tsx`, `routes.ts:22`) | `AUD-011` | `*` route silently renders `<Typing />` |

---

## 6. Server & API (`server/`)

| Feature / Sub-feature | Status | Verification | Audit IDs | Notes |
|---|---|---|---|---|
| **Core Express server, env config, DB connection, logging, healthcheck** | Broken | Verified (`backend/src/server.ts`, `app.ts`, `init/db.ts`) | `AUD-025`, `AUD-026`, `AUD-031` | 12-line stub logging `req` to stdout on `:6969`, no DB, vulnerable deps |
| **Auth & sessions** (register, login, Google OAuth, JWT/session verification, email verify, password reset) | Missing | Verified (`backend/src/middlewares/auth.ts`, `api/routes/users.ts`) | `AUD-025` | Not implemented |
| **Result submission, server-side validation & anti-cheat** | Missing | Verified (`backend/src/api/controllers/result.ts`, `packages/contracts/src/results.ts`) | `AUD-025` | Not implemented |
| **Personal Bests (mode + tag PBs)** | Missing | Verified (`backend/src/dal/user.ts`, `utils/pb.ts`) | — | Not implemented |
| **Leaderboards** (all-time, daily, weekly XP, friends filter, rank lookup) | Missing | Verified (`backend/src/api/routes/leaderboards.ts`, `dal/leaderboards.ts`, `services/weekly-xp-leaderboard.ts`) | — | Not implemented |
| **XP & Streaks** | Missing | Verified (`backend/src/api/controllers/result.ts`, `dal/user.ts`) | — | Not implemented |
| **Config, Tags & Presets sync** | Missing | Verified (`backend/src/api/routes/configs.ts`, `presets.ts`, `users.ts`) | — | Not implemented |
| **Quotes API** (get, submit, approve/mod, rate, report) | Missing | Verified (`backend/src/api/routes/quotes.ts`, `dal/new-quotes.ts`, `quote-ratings.ts`) | — | Not implemented |
| **Friends / Connections & Notifications / Inbox** | Missing | Verified (`backend/src/api/routes/connections.ts`, `dal/connections.ts`, `users.ts`) | — | Not implemented |
| **Public API with API Keys** (generate/delete/toggle keys, `ApeKey` auth, rate-limited stats/results/PBs) | Missing | Verified (`backend/src/api/routes/ape-keys.ts`, `public.ts`) | — | Not implemented |
| **Rate limiting & Moderation tools** (admin endpoints, user reports, quote approval, banning) | Missing | Verified (`backend/src/middlewares/rate-limit.ts`, `api/routes/admin.ts`) | — | Not implemented |
