# Phase 9: Leaderboards, XP, Streaks & Anti-Cheat

**Phase Goal:** Implement server-side XP & daily streaks calculation, full server-side anti-cheat & result replay verification, and all-time (15s/60s), daily, and weekly XP leaderboards (with Redis/MongoDB sorted backing, friends filter, language filter, pagination, and user rank lookup).

---

### `P9-T01` — Implement XP & Streak Services and Weekly XP / Daily / All-Time Leaderboard Backend
- **Goal:** Build `xp.service.ts` (calculating base XP, accuracy/punctuation/numbers/streak bonuses, daily streak updates honoring `streakHourOffset`), `leaderboard.service.ts` (all-time `time 15`/`60` per language, daily `time 15`/`60` + `yesterday`, weekly XP + `lastWeek`, paginated queries + own rank + `friendsOnly` filtering), and background refresh/cleanup job.
- **Fixes:** Parity rows (Leaderboards, XP & Streaks)
- **Depends on:** `P7-T04`, `P8-T05`
- **Files:**
  - Create: `server/src/services/xp.service.ts`, `server/src/services/leaderboard.service.ts`, `server/src/jobs/leaderboard-refresh.job.ts`, `server/src/controllers/leaderboard.controller.ts`, `server/src/routes/leaderboard.routes.ts`, `server/src/__tests__/leaderboards.integration.spec.ts`
  - Modify: `server/src/services/result.service.ts`, `server/src/routes/index.ts`
- **Steps:**
  1. Implement `xp.service.ts`: calculate XP per valid saved test (`floor(testDuration * (wpm/10) * accuracyFactor * modifiers)` + daily first-test/streak bonus), update `User.xp`, and update `User.streak` (`length`, `maxLength`, `lastResultTimestamp`, using `hourOffset`).
  2. Implement `leaderboard.service.ts`:
     - On valid `POST /api/v1/results` (not `lbOptOut`, not `banned`, `acc >= 75`, `testDuration >= 15`, standard `normal` difficulty, no non-PB funbox), upsert `LeaderboardEntry` for `allTime:time:15:<lang>`, `allTime:time:60:<lang>`, `daily:time:15:<lang>:<YYYY-MM-DD>`, `daily:time:60:<lang>:<YYYY-MM-DD>`, and increment `weeklyXp:<YYYY-Www>`.
     - Use Redis `ZADD`/`ZREVRANK`/`ZRANGE` when `REDIS_URL` is configured, or indexed MongoDB `LeaderboardEntry` queries otherwise.
  3. Implement `GET /api/v1/leaderboards` (with `friendsOnly`, pagination, minWpm) and `GET /api/v1/leaderboards/rank`.
- **Contracts:** `POST /api/v1/results` returns `{ ..., xp, xpBreakdown, streak }`; `GET /api/v1/leaderboards?type=allTime&mode=time&mode2=15&language=english&page=0` returns sorted entries + total count.
- **Edge cases and failure handling:** Users with `lbOptOut: true`, `banned: true`, or unverified email (`!emailVerified`) are excluded from public leaderboards.
- **Tests:** `leaderboards.integration.spec.ts` tests ranking order (higher WPM wins; tie-breaker earlier timestamp), `lbOptOut` exclusion, daily/yesterday isolation, weekly XP accumulation, streak increment & reset after missed day, and rank lookup.
- **Verification commands:**
  - `cd server && pnpm test && pnpm typecheck`
- **Acceptance criteria:**
  - XP, streaks, all-time, daily, and weekly XP leaderboards are computed accurately and persisted.
- **Rollback:** `git reset --hard HEAD~1`.

---

### `P9-T02` — Implement Server-Side Anti-Cheat & EventLog Verification
- **Goal:** Implement comprehensive server-side validation and bot/cheat detection in `anticheat.service.ts` using `@fizztype/shared` scoring recalculation on `eventLog`, result spacing checks, duplicate detection, inhuman speed/consistency/overlap/spacing-variance heuristics, and `AnticheatLog` auditing.
- **Fixes:** Parity rows (Server result validation & anti-cheat)
- **Depends on:** `P9-T01`
- **Files:**
  - Create: `server/src/services/anticheat.service.ts`, `server/src/__tests__/anticheat.spec.ts`
  - Modify: `server/src/services/result.service.ts`
- **Steps:**
  1. Implement `anticheat.service.ts`:
     - When `eventLog` is supplied (required for leaderboard-eligible or high-WPM >150 tests), recompute `getResultStats(eventLog)` on the server using `@fizztype/shared` and reject (`422`) if client-reported `wpm`, `rawWpm`, `acc`, or `charStats` diverges beyond rounding tolerance (`> 1.0`).
     - Validate duration (`testDuration` vs `date` delta within bounds), check `wpm <= 350` (420 for `words 10`), `acc` bounds (`>= 75` for LB, `>= 50` overall), `afkDetected` (last 5s 0 keystrokes), `isRepeated` (`wpm === 0` or zero keystrokes).
     - Bot heuristics: zero keypress duration variance (`stdDev(keySpacing) < 2ms` over >30 keys) or impossible key overlap patterns -> flag in `AnticheatLog` and reject/block leaderboard entry.
     - Result spacing check (`timestamp - lastResultTimestamp >= testDuration * 1000 * 0.9` with first-result grace).
- **Contracts:** Forged `{ wpm: 250, charStats: [10, 0, 0, 0], testDuration: 15 }` or automated 0-variance event logs are rejected (`422`) and logged in `AnticheatLog`.
- **Edge cases and failure handling:** Legitimate fast typists (e.g., 180–250 WPM with natural key spacing variance and matching `eventLog`) pass cleanly.
- **Tests:** `anticheat.spec.ts` tests: forged WPM mismatch -> `422`, robotically uniform 50ms spacing -> flagged/rejected, rapid back-to-back overlapping timestamps -> `422`, and legitimate fast human `eventLog` -> `201`.
- **Verification commands:**
  - `cd server && pnpm test && pnpm lint`
- **Acceptance criteria:**
  - Server never trusts client-reported scores without verifying against `charStats`, `testDuration`, and `eventLog`.
- **Rollback:** `git reset --hard HEAD~1`.

---

### `P9-T03` — Build `/leaderboards` Page UI (All-Time, Daily, Weekly XP, Filters, Paging & Own Rank)
- **Goal:** Build `/leaderboards` matching Monkeytype's layout: sidebar switcher (`All-Time English` 15s/60s, `Daily`, `Weekly XP`), language/yesterday/lastWeek/friendsOnly filters, pinned user rank banner (`Your Rank`), paginated table with badges/WPM/Raw/Acc/Consistency/Date, and countdown timer to next leaderboard update.
- **Fixes:** `AUD-011` (`/leaderboards`), Parity rows (Leaderboards page)
- **Depends on:** `P9-T01`
- **Files:**
  - Create: `client/src/modules/leaderboards/pages/LeaderboardPage.tsx`, `client/src/modules/leaderboards/components/LeaderboardSidebar.tsx`, `LeaderboardTable.tsx`, `UserRankCard.tsx`, `client/src/modules/leaderboards/__tests__/LeaderboardPage.spec.tsx`
  - Modify: `client/src/App.tsx`
- **Steps:**
  1. Implement `LeaderboardPage.tsx` reading URL search params (`type`, `mode`, `mode2`, `language`, `yesterday`, `lastWeek`, `friendsOnly`, `page`) so board views are linkable.
  2. Build `LeaderboardSidebar.tsx` (All-time 15s/60s, Daily 15s/60s, Weekly XP, language selector, `friendsOnly` toggle when signed in).
  3. Build `UserRankCard.tsx` (pinned logged-in rank + `"Jump to my rank"` page button) and `LeaderboardTable.tsx` (linking usernames to `/profile/:username`).
  4. Wire `/leaderboards` route in `App.tsx`.
- **Contracts:** Clicking any leaderboard tab or page updates search params and renders server-backed rows with loading skeletons and empty state (`"No entries yet"`).
- **Edge cases and failure handling:** Signed-out user clicking `friendsOnly` prompts sign-in; user opted out (`lbOptOut`) sees opt-out notice in `UserRankCard`.
- **Tests:** `LeaderboardPage.spec.tsx` tests tab switching (`allTime 15` -> `weeklyXp`), pagination, clickable profile links, and `UserRankCard` jump-to-page behavior.
- **Verification commands:**
  - `cd client && pnpm test && pnpm lint && pnpm build`
- **Acceptance criteria:**
  - `/leaderboards` displays all 3 board types, filters, pagination, and own rank cleanly.
- **Rollback:** `git reset --hard HEAD~1`.
