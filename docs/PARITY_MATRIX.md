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
| **Mode: Time** (15 / 30 / 60 / 120 / custom) | Partial | Verified (repo: `packages/schemas`, `frontend/src/ts/test`) | `AUD-008`, `AUD-009` | 15/30/60/120 buttons work; custom duration tool icon has no click handler; timer uses drifting `setInterval` |
| **Mode: Words** (10 / 25 / 50 / 100 / custom) | Broken | Verified (repo: `frontend/src/ts/test`, `packages/schemas`) | `AUD-008` | Mode button highlights `words`, but TypingScreen still shows time selector & runs countdown timer |
| **Mode: Quote** (all / short / medium / long / thicc, search, favorite, submit, rate, report) | Broken | Verified (repo: `frontend/static/quotes`, `packages/schemas`) | `AUD-008` | Mode button exists only; no quotes data, length selector, search, favorite, submit, rate, or report |
| **Mode: Zen** | Broken | Verified (repo: `frontend/src/ts/test/test-logic.ts`) | `AUD-008` | Mode button exists only; no open-ended typing / Shift+Enter finish |
| **Mode: Custom text** (modal, word/time/section limits, delimiter, saved texts, generator) | Broken | Verified (repo: `frontend/src/ts/test`) | `AUD-008` | Mode button exists only; no custom text editor or saved texts |
| **Punctuation & Numbers toggles** | Broken | Verified (repo: `packages/schemas/src/configs.ts`) | `AUD-008` | UI toggles update context array, ignored by `sampleWords` |
| **Languages** (english, english_1k/5k/10k/25k/450k, code languages, other languages) | Broken | Verified (repo: `packages/schemas`) | `AUD-008` | Static `"english"` label with no picker or language word lists |
| **Difficulty** (normal, expert, master) | Missing | Verified (repo: `packages/schemas`) | — | No fail-on-error-word (expert) or fail-on-any-error (master) |
| **Funbox modifiers** | Missing | Verified (repo: `packages/schemas/src/configs.ts`) / Unverified full list in browser | — | None in FizzType |
| **Word generation & infinite scroll** | Broken | Verified (repo: `frontend/src/ts/test`) | `AUD-007`, `AUD-033` | Fixed unshuffled 432-word list; wraps index mod 432 while DOM stops at 432 |
| **Caret styles** (off, default, block, outline, underline, etc.) | Partial | Verified (repo: `packages/schemas/src/configs.ts`) | — | Only smooth slim bar (`default`) implemented |
| **Smooth caret** (off, slow, medium, fast) | Partial | Verified (repo: `packages/schemas/src/configs.ts`) | — | Hardcoded 100ms transition; no speed setting |
| **Pace caret** (off, average, pb, custom, etc.) | Missing | Verified (repo: `packages/schemas/src/configs.ts`) | — | Not implemented |
| **Live WPM / Accuracy / Burst / Timer styles** | Partial | Verified (repo: `packages/schemas/src/configs.ts`) | — | Only basic `MM:SS` timer shown; no live WPM/acc/burst or bar/mini styles |
| **Focus mode** (fade navbar/footer/selectors on typing start) | Partial | Verified (repo: `frontend/src/ts/pages`) | — | Fades navbar/footer/selectors on start; lacks strict focus styling |
| **Blind mode** | Missing | Verified (repo: `packages/schemas/src/configs.ts`) | — | No blind mode hiding error highlights until result |
| **Stop on error** (off, word, letter) & **Delete on error** | Missing | Verified (repo: `packages/schemas/src/configs.ts`) | — | Not implemented |
| **Confidence mode** (off, on, max) | Missing | Verified (repo: `packages/schemas/src/configs.ts`) | — | Cannot lock backspace on previous/current word |
| **Freedom mode & strict space** | Missing | Verified (repo: `packages/schemas/src/configs.ts`) | — | Cannot backspace to previous words; space on empty word ignored |
| **Extra & missed letters** | Partial | Verified (repo: `packages/event-log`, `frontend/src/ts/test`) | `AUD-001` | Extra letters render (up to 10); missed letters only counted on Space, not scored accurately |
| **Backspace across words & Ctrl+Backspace** | Missing | Verified (repo: `frontend/src/ts/test`) | `AUD-006` | Backspace stops at `currentIndex === 0`; `Ctrl+Backspace` deletes 1 char |
| **Restart & next-test shortcuts** (`Tab > Enter`, `quickRestart`: off/esc/tab/enter) | Broken | Verified (repo: `packages/schemas/src/configs.ts`) | `AUD-010` | `TypingScreen` resets on single `Tab`; `FooterKeys` & `TypingResult` say `Tab > Enter` |
| **Caps Lock warning** | Partial | Verified (repo: `frontend/src/ts/test`) | `AUD-006` | Indicator toggles, but keypress handler `.toLowerCase()` hides Caps Lock typing errors |
| **Out-of-focus overlay** | Partial | Verified (repo: `frontend/src/ts/test`) | `AUD-020` | Shows after 15s inactivity; capture listener blocks shortcuts & `Tab` accessibility |
| **IME & composition input / mobile keyboards** | Missing | Verified (repo: `frontend/src/ts/test/test-input.ts`) | `AUD-006` | `window` `keydown` only; no hidden input/composition events or mobile virtual keyboard support |
| **Command line palette** (`Esc` / `Ctrl+Shift+P` reaching every setting) | Missing | Verified (repo: `frontend/src/ts/commandline`) | `AUD-014` | `Ctrl+Shift+P` opens Theme modal only; `Escape` opens nothing |
| **Shareable test-settings links** (`?testSettings=...`) | Missing | Unverified (browser unavailable) | — | Not implemented |
| **Live visual layout parity** (spacing, typography, animations) | Partial | Unverified (browser unavailable) | — | Needs Chrome visual check or screenshots against live site |

---

## 2. Result View

| Feature / Sub-feature | Status | Verification | Audit IDs | Notes |
|---|---|---|---|---|
| **Primary stats (WPM, accuracy)** | Broken | Verified (repo: `frontend/src/ts/test/test-stats.ts`) | `AUD-001`, `AUD-002`, `AUD-004` | Layout matches, but WPM/acc formulas & integer rounding are wrong |
| **Secondary stats (test type, raw, chars, consistency, time)** | Broken | Verified (repo: `frontend/src/ts/test/test-stats.ts`, `kogasa`) | `AUD-003`, `AUD-005`, `AUD-016` | Wrong `raw` and `consistency` math; session time breaks at `>=60s` |
| **Per-second chart (WPM, raw/burst, errors, hover tooltip)** | Partial | Verified (repo: `frontend/src/ts/test`) | `AUD-017` | SVG chart renders, but pads missing seconds with `avgWpm` and hardcodes min Y-max 120 |
| **Input history (words history + corrected/missed highlight)** | Missing | Verified (repo: `frontend/src/ts/test`) | `AUD-015` | Stats breakdown (`faBars`) button has no `onClick` |
| **Watch replay** | Missing | Verified (repo: `frontend/src/ts/test`) | `AUD-015` | Replay button (`faBackwardStep`) has no `onClick` |
| **Practice missed / slow words** | Missing | Verified (repo: `frontend/src/ts/test`) | `AUD-015` | Practice button (`faTriangleExclamation`) just calls `onRestart` |
| **Personal-best marker & crown/confetti** | Missing | Verified (repo: `backend/src/api/controllers/result.ts`) | — | No PB tracking or crown indicator |
| **Screenshot export (image) & copy** | Partial | Unverified (browser unavailable) | `AUD-015` | Image button copies plain text only, no PNG/canvas screenshot |
| **Result tags selector & sign-in prompt** | Broken | Unverified (browser unavailable) | `AUD-015` | Sign-in button has no `onClick`; no tags UI |
| **Result saving & invalidation notices** (too short, AFK, repeated, failed) | Missing | Verified (repo: `backend/src/anticheat`) | — | Not implemented |

---

## 3. Settings Page (`/settings`)

| Feature / Sub-feature | Status | Verification | Audit IDs | Notes |
|---|---|---|---|---|
| **Settings route & page shell** (quick nav, collapsible sections, search) | Missing | Verified (repo: `frontend/src/ts/pages`, `packages/schemas/src/configs.ts`) | `AUD-011` | `/settings` falls through to `<Typing />` |
| **Behavior group** (tags, presets, difficulty, quickRestart, repeatQuotes, blindMode, minSpeed/Acc/Burst, language, funbox, etc.) | Missing | Verified (repo: `packages/schemas/src/configs.ts`) | — | None implemented |
| **Input group** (freedomMode, strictSpace, oppositeShiftMode, stopOnError, confidenceMode, quickEnd, indicateTypos, hideExtraLetters, lazyMode, layout, etc.) | Missing | Verified (repo: `packages/schemas/src/configs.ts`) | — | None implemented |
| **Sound group** (soundVolume, click sound packs, error sound, time warning) | Missing | Verified (repo: `packages/schemas/src/configs.ts`) | — | `change-logs.ts` mentions sound engine in v0.0.1, but zero audio code exists |
| **Caret group** (smoothCaret, caretStyle, paceCaret, repeatedPace, paceCaretStyle) | Missing | Verified (repo: `packages/schemas/src/configs.ts`) | — | Not implemented |
| **Appearance group** (timerStyle/Color/Opacity, liveStats styles, highlightMode, tapeMode, smoothLineScroll, showAllLines, decimals, speedUnit, startGraphsAtZero, maxLineWidth, fontSize, fontFamily, keymap) | Missing | Verified (repo: `packages/schemas/src/configs.ts`) | — | Not implemented |
| **Theme group** (flipTestColors, colorfulMode, customBackground, autoSwitchTheme, randomTheme, preset themes, custom theme editor, favorite themes) | Partial | Verified (repo: `packages/schemas/src/configs.ts`) | `AUD-012`, `AUD-013`, `AUD-024` | 31 preset themes in modal; 3 broken by ID mismatch (`AUD-012`), 10 inverted (`AUD-013`), no custom theme or settings group |
| **Hide elements group** (showKeyTips, showOutOfFocusWarning, capsLockWarning, showAverage, showPb) | Missing | Verified (repo: `packages/schemas/src/configs.ts`) | — | Not implemented (ads excluded per prompt) |
| **Danger zone group** (import/export JSON config, reset settings) | Missing | Verified (repo: `packages/schemas/src/configs.ts`) | — | Not implemented |
| **Keyboard layout emulation & keymap display** | Missing | Verified (repo: `packages/schemas/src/configs.ts`) | — | Not implemented |
| **Tags & Presets CRUD** | Missing | Verified (repo: `backend/src/api/controllers/user.ts`) | — | Not implemented |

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
| **Footer, Version & Changelog modal** | Partial | Verified (in FizzType source) | `AUD-014` | Works, except `Ctrl+Shift+P` opens theme modal instead of command line |
| **404 & Error states** | Missing | Verified (repo: `frontend/src/ts/pages`) | `AUD-011` | `*` route silently renders `<Typing />` |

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
