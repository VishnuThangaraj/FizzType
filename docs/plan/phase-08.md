# Phase 8: Account Page, Statistics, History, Tags, Presets & Account Settings

**Phase Goal:** Build `/account` (summary stats, level/XP bar, streaks, PB tables + all-PBs modal, interactive history/histogram/daily activity charts + calendar, multi-criteria filters & saved filter presets, paginated results table, CSV export) and `/account-settings` (name, email, password, linked Google auth, blocked users, lbOptOut, tags, presets, reset & delete account).

---

### `P8-T01` — Build `/account` Summary, Personal Bests Tables & Activity Calendar
- **Goal:** Create `/account` page shell with profile summary header (avatar, join date, XP/level progress bar, current/max streak, started/completed tests, total typing time), `time` (15/30/60/120) & `words` (10/25/50/100) PB summary cards, `PbTablesModal` (all languages/modifiers PBs), and 365-day `ActivityCalendar` heatmap.
- **Fixes:** Parity rows (Account page stats, PBs, Activity calendar)
- **Depends on:** `P7-T04`
- **Files:**
  - Create: `client/src/modules/account/pages/AccountPage.tsx`, `client/src/modules/account/components/AccountSummary.tsx`, `PersonalBestsGrid.tsx`, `PbTablesModal.tsx`, `ActivityCalendar.tsx`, `client/src/modules/account/utils/account-stats.ts`, `client/src/modules/account/__tests__/AccountPage.spec.tsx`
  - Modify: `client/src/App.tsx`
- **Steps:**
  1. Implement `account-stats.ts` computing XP level from total XP (`level = floor(...)`), total typing time (`hh:mm:ss`), averages (all-time & last 10 tests), and daily test counts for the 52-week calendar grid.
  2. Build `AccountSummary.tsx`, `PersonalBestsGrid.tsx`, `PbTablesModal.tsx`, and `ActivityCalendar.tsx` (with hover day tooltip showing date + test count).
  3. Wire `/account` protected route in `App.tsx`.
- **Contracts:** `/account` fetches user summary + full results list cleanly with loading & empty states.
- **Edge cases and failure handling:** Account with 0 tests displays clean `"No tests completed yet"` empty state and `-` in PB cells without `NaN`.
- **Tests:** `AccountPage.spec.tsx` tests empty user state, populated user with PBs/streaks/XP, and opening `PbTablesModal`.
- **Verification commands:**
  - `cd client && pnpm test && pnpm lint`
- **Acceptance criteria:**
  - `/account` displays accurate PBs, XP/level, streaks, typing time, and activity calendar.
- **Rollback:** `git reset --hard HEAD~1`.

---

### `P8-T02` — Build Account History, Histogram & Daily Activity Charts + Filters & Filter Presets
- **Goal:** Implement `/account` interactive SVG/Canvas charts (WPM/Raw/Accuracy trend history chart with linear trendline, WPM distribution histogram, daily activity bar chart), multi-dimensional filter bar (mode, mode2, language, difficulty, date range, tags, PB-only, funbox), and saved Result Filter Presets CRUD (`POST/DELETE /api/v1/users/resultFilterPresets`).
- **Fixes:** Parity rows (Account history charts, Filters & filter presets)
- **Depends on:** `P8-T01`
- **Files:**
  - Create: `server/src/controllers/user-filters.controller.ts`, `server/src/__tests__/user-filters.integration.spec.ts`, `client/src/modules/account/components/HistoryChart.tsx`, `HistogramChart.tsx`, `DailyActivityChart.tsx`, `ResultFilters.tsx`, `client/src/modules/account/__tests__/ResultFilters.spec.tsx`
  - Modify: `server/src/routes/user.routes.ts`, `client/src/modules/account/pages/AccountPage.tsx`
- **Steps:**
  1. Add `POST /api/v1/users/resultFilterPresets` and `DELETE /api/v1/users/resultFilterPresets/:id` endpoints (capped at 20 presets per user, Zod-validated).
  2. Implement `ResultFilters.tsx` toggling `above`/`below` metrics, modes, languages, difficulties, tags, date presets (`last day`, `last week`, `last month`, `all`), and preset save/apply/delete.
  3. Implement `HistoryChart.tsx` (honoring `config.accountChart` toggles), `HistogramChart.tsx`, and `DailyActivityChart.tsx` reacting live to filtered results.
- **Contracts:** Changing any filter immediately updates summary averages, charts, and results table below.
- **Edge cases and failure handling:** Filtered subset with 0 results renders empty chart placeholders safely.
- **Tests:** Server integration tests for preset create/delete/limit; client tests verifying filter toggles narrow displayed results and update chart points.
- **Verification commands:**
  - `cd server && pnpm test && cd ../client && pnpm test`
- **Acceptance criteria:**
  - All 3 account charts and multi-criteria filter presets work end-to-end.
- **Rollback:** `git reset --hard HEAD~1`.

---

### `P8-T03` — Build Account Results Table, Inline Mini-Charts & CSV Export
- **Goal:** Implement paginated/sorted Results Table on `/account` showing WPM, Raw, Accuracy, Consistency, Characters, Mode, Info badges (punctuation, numbers, difficulty, funbox, blind, PB), Tags editor, Date, expandable mini per-second chart, and full CSV Export (with RFC 4180 escaping).
- **Fixes:** Parity rows (Results table & CSV export)
- **Depends on:** `P8-T02`
- **Files:**
  - Create: `client/src/modules/account/components/ResultsTable.tsx`, `MiniResultChart.tsx`, `client/src/modules/account/utils/csv-export.ts`, `client/src/modules/account/__tests__/csv-export.spec.ts`
  - Modify: `client/src/modules/account/pages/AccountPage.tsx`
- **Steps:**
  1. Implement `csv-export.ts` serializing filtered results to RFC 4180 CSV (quoting commas/quotes/newlines and neutralizing formula-injection prefixes `=`, `+`, `-`, `@`).
  2. Implement `ResultsTable.tsx` with column sorting, `"load more"` / pagination, expandable row showing `MiniResultChart`, and `"Export CSV"` download button.
- **Contracts:** Exported `.csv` opens cleanly with header row `_id,isPb,wpm,rawWpm,acc,consistency,charStats,mode,mode2,language,difficulty,punctuation,numbers,tags,timestamp`.
- **Edge cases and failure handling:** Formula characters at cell start (`=cmd`) are safely prefixed/escaped in CSV export; clicking `"load older results"` fetches next batch using `offset` until exhausted.
- **Tests:** `csv-export.spec.ts` checks quoting, newline escaping, and formula-injection protection; component test verifies sorting & pagination.
- **Verification commands:**
  - `cd client && pnpm test && pnpm lint`
- **Acceptance criteria:**
  - Results table sorts, expands mini-charts, paginates, and exports safe CSV.
- **Rollback:** `git reset --hard HEAD~1`.

---

### `P8-T04` — Implement Tags & Presets CRUD (Server + Settings + Result Tag Editing)
- **Goal:** Add full CRUD for user Tags (`POST/PATCH/DELETE /api/v1/users/tags`, `DELETE /api/v1/users/tags/:tagId/personalBests`, `PATCH /api/v1/results/tags`) and Config Presets (`GET/POST/PATCH/DELETE /api/v1/presets`), plus client UI in `/settings`, Command Line, and `EditResultTagsModal` on Result View & Account Table.
- **Fixes:** `AUD-015` (tags), Parity rows (Tags & Presets CRUD)
- **Depends on:** `P8-T03`
- **Files:**
  - Create: `server/src/controllers/tag.controller.ts`, `preset.controller.ts`, `server/src/routes/preset.routes.ts`, `server/src/__tests__/tags-presets.integration.spec.ts`, `client/src/modules/settings/components/TagsSetting.tsx`, `PresetsSetting.tsx`, `client/src/modules/typing/components/modals/EditResultTagsModal.tsx`
  - Modify: `server/src/routes/user.routes.ts`, `server/src/routes/result.routes.ts`, `server/src/routes/index.ts`, `client/src/modules/settings/pages/SettingsPage.tsx`, `client/src/modules/typing/pages/TypingResult.tsx`, `client/src/modules/account/components/ResultsTable.tsx`
- **Steps:**
  1. Implement tag CRUD + tag PB calculation on result save/tag update, and preset CRUD (`full` or `partial` setting groups).
  2. Build `TagsSetting.tsx` (create/rename/delete/toggle active/clear tag PB), `PresetsSetting.tsx` (create/edit/apply/delete), and `EditResultTagsModal.tsx` wired to Result View and Results Table.
  3. Register active tags & presets in Command Line palette.
- **Contracts:** Applying a Preset updates `ConfigProvider` and syncs; tagging an existing result recalculates `tagPbs`.
- **Edge cases and failure handling:** Duplicate tag/preset name returns `409`; exceeding max tags (15) or presets (15) returns `422`.
- **Tests:** `tags-presets.integration.spec.ts` tests tag CRUD, preset CRUD, partial preset application, and tag PB updates on `PATCH /api/v1/results/tags`.
- **Verification commands:**
  - `cd server && pnpm test && cd ../client && pnpm test`
- **Acceptance criteria:**
  - Tags and Presets work across Settings, Command Line, Typing Result, and Account filters.
- **Rollback:** `git reset --hard HEAD~1`.

---

### `P8-T05` — Build `/account-settings` (Name, Email, Password, Linked Auth, Blocked Users, lbOptOut, Reset/Delete)
- **Goal:** Implement all user account management endpoints on `server` and `/account-settings` tabbed UI on `client` (Account tab, Authentication tab, Blocked Users tab, Danger Zone tab; API Keys tab added in Phase 10).
- **Fixes:** `AUD-011` (`/account-settings`), Parity rows (Account Settings)
- **Depends on:** `P8-T04`
- **Files:**
  - Create: `server/src/controllers/user-account.controller.ts`, `server/src/routes/user.routes.ts`, `server/src/__tests__/user-account.integration.spec.ts`, `client/src/modules/account/pages/AccountSettingsPage.tsx`, `client/src/modules/account/components/settings/AccountTab.tsx`, `AuthenticationTab.tsx`, `BlockedUsersTab.tsx`, `DangerZoneTab.tsx`, `client/src/modules/account/__tests__/AccountSettingsPage.spec.tsx`
  - Modify: `server/src/routes/index.ts`, `client/src/App.tsx`
- **Steps:**
  1. Implement server endpoints: `PATCH /users/name` (rate-limited + uniqueness check), `PATCH /users/email` (requires password, resets `emailVerified: false`, sends verification email), `PATCH /users/password` (verifies currentPassword, revokes refresh tokens), `POST /users/password` (for Google-only accounts), `DELETE /users/auth/google` (blocked if no password set!), `PATCH /users/leaderboardOptOut` (purges user from `LeaderboardEntry`), `DELETE /users/personalBests`, `POST /users/reset` (requires password), `DELETE /users/me` (requires password, deletes results/configs/presets/connections/apekeys/user).
  2. Build `AccountSettingsPage.tsx` with left tab navigation (`Account`, `Authentication`, `Blocked Users`, `API Keys` slot, `Danger Zone`) and re-authentication confirmation modals.
  3. Wire `/account-settings` protected route in `App.tsx`.
- **Contracts:** Unlinking Google OAuth when user has no `passwordHash` returns `400` preventing lockout; resetting or deleting account requires current password verification (or recent re-auth).
- **Edge cases and failure handling:** Wrong password returns `403` without mutating account; opt-out from leaderboards immediately removes user entries from leaderboards.
- **Tests:** `user-account.integration.spec.ts` tests every mutation + failure guards (`403` wrong password, `409` duplicate name, `400` last-auth-method removal, full cascade delete).
- **Verification commands:**
  - `cd server && pnpm test && cd ../client && pnpm test && pnpm build`
- **Acceptance criteria:**
  - All `/account-settings` actions persist to DB and enforce security guards.
- **Rollback:** `git reset --hard HEAD~1`.
