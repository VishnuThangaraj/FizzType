# Phase 10: Profiles, Friends, Notifications, Quotes, API Keys & Moderation

**Phase Goal:** Build public user profiles (`/profile` & `/profile/:username`) with profile editing & badges, friends & friend requests (`/friends`), user blocking & reporting, notifications/inbox modal (navbar bell), quote submission/rating/reporting/favorites, API Keys (`ApeKey`) CRUD + public read endpoints, and moderation endpoints.

---

### `P10-T01` — Build Public Profiles (`/profile`, `/profile/:username`), Profile Editing & Badges
- **Goal:** Implement `GET /api/v1/users/:uidOrName/profile` and `PATCH /api/v1/users/profile` on server, and `/profile` search + `/profile/:username` pages on client displaying avatar, badges, join date, XP/level, streak, bio, keyboard, social links, typing stats, PB summary, and activity calendar.
- **Fixes:** Parity rows (Public Profile, Profile Editing, Badges)
- **Depends on:** `P8-T05`, `P9-T01`
- **Files:**
  - Create: `server/src/controllers/profile.controller.ts`, `server/src/__tests__/profile.integration.spec.ts`, `client/src/modules/profile/pages/ProfilePage.tsx`, `ProfileSearchPage.tsx`, `client/src/modules/profile/components/EditProfileModal.tsx`, `UserReportModal.tsx`, `client/src/modules/profile/__tests__/ProfilePage.spec.tsx`
  - Modify: `server/src/routes/user.routes.ts`, `client/src/App.tsx`
- **Steps:**
  1. Implement `GET /users/:uidOrName/profile` (case-insensitive username or ObjectId lookup, returning public fields only—never email or tokens; shows banned badge if banned) and `PATCH /users/profile` (validating `bio <= 250`, `keyboard <= 75`, safe `https?://` social links, `selectedBadgeId` owned by user).
  2. Build `ProfileSearchPage.tsx` (`/profile` search input navigating to `/profile/:username`) and `ProfilePage.tsx` (`/profile/:username`) with Friend action button, Block button, Report button, and Edit Profile button (when viewing own profile).
  3. Wire `/profile` and `/profile/:username` in `App.tsx`.
- **Contracts:** `GET /api/v1/users/alice/profile` returns `200 { name, addedAt, xp, streak, typingStats, personalBests, profileDetails, badges, lbOptOut }` or `404` if nonexistent.
- **Edge cases and failure handling:** Unknown username renders clean `"User not found"` state with link to `/profile` search.
- **Tests:** Server integration tests for public profile privacy (email omitted), badge ownership check (`403` for unowned badge), and bio XSS/length limits; client tests for `/profile/:username` render & edit modal.
- **Verification commands:**
  - `cd server && pnpm test && cd ../client && pnpm test`
- **Acceptance criteria:**
  - Public profiles render without leaking private fields; users can edit bio/keyboard/socials/badges.
- **Rollback:** `git reset --hard HEAD~1`.

---

### `P10-T02` — Build Friends, Friend Requests & User Blocking (`/friends`)
- **Goal:** Implement `/api/v1/connections` CRUD, `/api/v1/users/block` endpoints, and `/friends` page listing friends (with summary stats & PBs), pending incoming/outgoing friend requests, add-friend modal, and blocked users integration in `/account-settings`.
- **Fixes:** Parity rows (Friends, Friend requests, User blocking)
- **Depends on:** `P10-T01`
- **Files:**
  - Create: `server/src/controllers/connection.controller.ts`, `server/src/routes/connection.routes.ts`, `server/src/__tests__/connections.integration.spec.ts`, `client/src/modules/friends/pages/FriendsPage.tsx`, `client/src/modules/friends/__tests__/FriendsPage.spec.tsx`
  - Modify: `server/src/routes/index.ts`, `server/src/routes/user.routes.ts`, `client/src/App.tsx`, `client/src/modules/account/components/settings/BlockedUsersTab.tsx`
- **Steps:**
  1. Implement `GET /connections`, `POST /connections` (creates pending connection + `InboxMessage` notification for receiver; rejects if blocked or self-request or already connected), `PATCH /connections/:id` (only receiver can accept/reject), `DELETE /connections/:id` (either party can remove/cancel).
  2. Implement `POST /users/block` (adds to `blockedUids` and removes any active connection) and `DELETE /users/block/:targetUid`.
  3. Build `FriendsPage.tsx` and wire `/friends` protected route in `App.tsx`.
- **Contracts:** Only `receiverUid` may accept a pending request (`403` otherwise); blocked users cannot send friend requests (`403`).
- **Edge cases and failure handling:** Self-friend request returns `422`; duplicate pending request returns `409`.
- **Tests:** `connections.integration.spec.ts` covers full request -> accept -> list -> block -> reject-new-request lifecycle; client test verifies UI accept/remove actions.
- **Verification commands:**
  - `cd server && pnpm test && cd ../client && pnpm test`
- **Acceptance criteria:**
  - Friends, requests, and user blocking enforce strict authorization and update UI cleanly.
- **Rollback:** `git reset --hard HEAD~1`.

---

### `P10-T03` — Build Notifications Inbox & Announcements (`Navbar` Bell)
- **Goal:** Implement `GET /api/v1/users/inbox`, `PATCH /api/v1/users/inbox`, `GET /api/v1/psas`, and `AlertsModal` / Inbox drawer triggered by the `Navbar` bell icon (showing unread badge count, global announcements/PSAs, friend requests, and system notifications).
- **Fixes:** `AUD-018`, Parity rows (Notifications inbox)
- **Depends on:** `P10-T02`
- **Files:**
  - Create: `server/src/controllers/inbox.controller.ts`, `server/src/routes/psa.routes.ts`, `server/src/__tests__/inbox.integration.spec.ts`, `client/src/shared/context/AlertsProvider.tsx`, `client/src/shared/components/ui/modal/AlertsModal.tsx`, `client/src/shared/components/ui/modal/__tests__/AlertsModal.spec.tsx`
  - Modify: `server/src/routes/user.routes.ts`, `server/src/routes/index.ts`, `client/src/shared/components/layout/navbar/Navbar.tsx`, `client/src/main.tsx`
- **Steps:**
  1. Implement `GET /psas` (public announcements) and `GET /users/inbox` / `PATCH /users/inbox` (mark read / delete messages scoped to `req.user.uid`).
  2. Create `AlertsProvider` polling/fetching inbox & PSAs on auth boot and computing `unreadCount`.
  3. Wire `Navbar.tsx` bell button `onClick` to open `AlertsModal` and render unread dot badge.
- **Contracts:** Marking messages read via `PATCH /api/v1/users/inbox` decrements `unreadCount` immediately and persists in DB.
- **Edge cases and failure handling:** Signed-out users clicking bell see public PSAs + `"Sign in for personal notifications"` cleanly.
- **Tests:** `inbox.integration.spec.ts` verifies users cannot mark/delete another user's inbox message; `AlertsModal.spec.tsx` tests opening from Navbar bell and marking read.
- **Verification commands:**
  - `cd server && pnpm test && cd ../client && pnpm test`
- **Acceptance criteria:**
  - Clicking Navbar bell opens Notifications/Announcements modal with working read/delete actions.
- **Rollback:** `git reset --hard HEAD~1`.

---

### `P10-T04` — Build Quotes API & UI (Search, Favorite, Submit, Rate, Report)
- **Goal:** Implement MongoDB-backed `/api/v1/quotes` endpoints (paginated search, submit quote, rate 1–5, report quote, favorite/unfavorite quote) and client modals (`QuoteSubmitModal`, `QuoteRateModal`, `QuoteReportModal`, updated `QuoteSearchModal`) integrated into Test Page & Result View.
- **Fixes:** Parity rows (Quote submit, rate, report, favorite)
- **Depends on:** `P5-T02`, `P7-T03`
- **Files:**
  - Create: `server/src/controllers/quote.controller.ts`, `server/src/routes/quote.routes.ts`, `server/src/__tests__/quotes.integration.spec.ts`, `client/src/modules/typing/components/modals/QuoteSubmitModal.tsx`, `QuoteRateModal.tsx`, `QuoteReportModal.tsx`
  - Modify: `server/src/routes/index.ts`, `server/src/routes/user.routes.ts`, `client/src/modules/typing/components/modals/QuoteSearchModal.tsx`, `client/src/modules/typing/pages/TypingResult.tsx`
- **Steps:**
  1. Implement server endpoints: `GET /quotes` (filter by `language`, `groups`, `search`), `GET /quotes/:id/rating`, `POST /quotes` (rate-limited, `approved: false`), `POST /quotes/rate` (upsert `QuoteRating` and update `ratingSum`/`ratingCount`), `POST /quotes/report`, `POST/DELETE /users/favoriteQuotes`.
  2. Build `QuoteSubmitModal`, `QuoteRateModal`, `QuoteReportModal` and wire quote rating/reporting/favorite buttons into `QuoteSearchModal` and `TypingResult` (when `mode === "quote"`).
- **Contracts:** Rating the same quote twice updates the user's single `QuoteRating` document without inflating `ratingCount`.
- **Edge cases and failure handling:** Duplicate quote text or quote < 60 chars returns `422`.
- **Tests:** `quotes.integration.spec.ts` tests search, rating idempotency, favorite toggle, submission (`approved: false` excluded from public `GET /quotes`), and reporting.
- **Verification commands:**
  - `cd server && pnpm test && cd ../client && pnpm test`
- **Acceptance criteria:**
  - Quote search, favorite, submit, rate, and report work end-to-end.
- **Rollback:** `git reset --hard HEAD~1`.

---

### `P10-T05` — Build Public API Keys (`ApeKey`) CRUD, Public Read Endpoints & Account Settings Tab
- **Goal:** Implement `/api/v1/ape-keys` management (generate secure 32-byte key shown once, stored as SHA-256 hash), `Authorization: ApeKey <key>` authentication middleware with separate rate limit (30 req/min), public read endpoints (`/results/last`, `/users/personalBests`, `/users/stats`), and `ApeKeysTab` inside `/account-settings`.
- **Fixes:** Parity rows (API keys, Public API)
- **Depends on:** `P8-T05`
- **Files:**
  - Create: `server/src/middleware/ape-key-auth.ts`, `server/src/controllers/ape-key.controller.ts`, `server/src/routes/ape-key.routes.ts`, `server/src/__tests__/ape-keys.integration.spec.ts`, `client/src/modules/account/components/settings/ApeKeysTab.tsx`
  - Modify: `server/src/routes/index.ts`, `server/src/routes/result.routes.ts`, `server/src/routes/user.routes.ts`, `client/src/modules/account/pages/AccountSettingsPage.tsx`
- **Steps:**
  1. Implement `ape-key.controller.ts` (`GET`, `POST` capped at 5 keys per user, `PATCH` toggle/rename, `DELETE`) and add ApeKey-readable `GET /api/v1/users/personalBests` and `GET /api/v1/users/stats` handlers in `user.controller.ts` + `user.routes.ts`.
  2. Implement `ape-key-auth.ts` hashing incoming `ApeKey <token>`, verifying `enabled: true` and non-banned user, updating `lastUsedOn`, and enforcing 30 req/min rate limit, and attach `optionalApeKeyAuth` to `GET /results/last`, `GET /users/personalBests`, `GET /users/stats`, and `GET /public/typingStats`.
  3. Build `ApeKeysTab.tsx` with Create Modal showing full key once with Copy button, enable/disable switch, and delete confirmation.
- **Contracts:** Disabled or deleted ApeKey returns `401`; plaintext key is never returned again by `GET /api/v1/ape-keys`.
- **Edge cases and failure handling:** Exceeding 5 keys returns `422`; ApeKey cannot call mutating account endpoints (only whitelisted GET endpoints).
- **Tests:** `ape-keys.integration.spec.ts` verifies key creation, one-time reveal, ApeKey auth on `GET /results/last`, disabled key `401`, and rejection on mutating endpoint `403`.
- **Verification commands:**
  - `cd server && pnpm test && cd ../client && pnpm test`
- **Acceptance criteria:**
  - Users can generate, toggle, delete, and authenticate read requests with ApeKeys.
- **Rollback:** `git reset --hard HEAD~1`.

---

### `P10-T06` — Build Server Moderation Tools (Approve/Reject Quotes, Resolve Reports, Ban Users)
- **Goal:** Implement `requireRole("moderator" | "admin")` middleware and `/api/v1/admin` endpoints for quote moderation, user/quote report triage, and user banning, with tests confirming regular users receive `403`.
- **Fixes:** Parity rows (Server moderation tools)
- **Depends on:** `P10-T04`
- **Files:**
  - Create: `server/src/middleware/require-role.ts`, `server/src/controllers/admin.controller.ts`, `server/src/routes/admin.routes.ts`, `server/src/__tests__/admin.integration.spec.ts`
  - Modify: `server/src/routes/index.ts`
- **Steps:**
  1. Implement `requireRole(...roles)` checking `req.user.role`.
  2. Implement `GET /admin/quotes/pending`, `POST /admin/quotes/:id/approve`, `POST /admin/quotes/:id/reject`, `GET /admin/reports`, `PATCH /admin/reports/:id`, `POST /admin/users/:uid/ban` (sets `banned: true` and purges user from leaderboards).
- **Contracts:** Non-admin/non-mod user calling `/api/v1/admin/*` receives `403 Forbidden`.
- **Edge cases and failure handling:** Admin cannot ban self (`422`).
- **Tests:** `admin.integration.spec.ts` tests `401` unauthenticated, `403` regular user, and moderator/admin quote approval, report resolution, and user ban + leaderboard purge.
- **Verification commands:**
  - `cd server && pnpm test && pnpm typecheck && pnpm lint`
- **Acceptance criteria:**
  - All moderation endpoints enforce role authorization and pass integration tests.
- **Rollback:** `git reset --hard HEAD~1`.
