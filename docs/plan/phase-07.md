# Phase 7: Authentication, Result Saving & Config Sync

**Phase Goal:** Implement full server & client authentication (email/password register/login, JWT access + HTTP-only refresh cookie, Google OAuth 2.0, email verification, password reset), authenticated result saving (with server-side schema/recalculation validation), and bidirectional config sync (`GET/PATCH /api/v1/configs`).

---

### `P7-T01` — Implement Server Auth Service, JWT/Refresh Cookies, Google OAuth 2.0 & Mailer
- **Goal:** Build complete authentication backend: password hashing (`bcrypt` cost 12), JWT access tokens (`15m`) + rotating HTTP-only refresh token cookies (`30d`), Google OAuth 2.0 authorization code callback, email verification & password reset tokens (SHA-256 hashed in DB), and `requireAuth` middleware.
- **Fixes:** `AUD-025` (auth), Parity rows (Server Auth & sessions)
- **Depends on:** `P3-T04`
- **Files:**
  - Create: `server/src/services/mail.service.ts`, `server/src/services/auth.service.ts`, `server/src/middleware/auth.ts`, `server/src/controllers/auth.controller.ts`, `server/src/controllers/user.controller.ts`, `server/src/routes/auth.routes.ts`, `server/src/routes/user.routes.ts`, `server/src/__tests__/auth.integration.spec.ts`
  - Modify: `server/package.json`, `server/src/config/env.ts`, `server/.env.example`, `server/src/routes/index.ts`
- **Steps:**
  1. Add `nodemailer` (`@types/nodemailer`) to `server/package.json` and optional `SMTP_*` + `GOOGLE_CLIENT_ID`/`GOOGLE_CLIENT_SECRET`/`GOOGLE_CALLBACK_URL` vars to `env.ts` & `.env.example`.
  2. Implement `mail.service.ts` sending real SMTP emails when `SMTP_HOST` is configured and capturing/logging JSON messages in memory/dev when unset.
  3. Implement `auth.service.ts`:
     - `register(name, email, password)`: checks unique email & `nameLower`, hashes password with `bcrypt`, creates `User` + default `Config`, generates random 32-byte email verification token (stored hashed), sends verification email, issues access + refresh tokens.
     - `login(email, password)`: timing-safe `bcrypt.compare`, rejects banned accounts (`403`), rotates refresh token.
     - `refresh(cookieToken)`: verifies refresh JWT + matches SHA-256 hash in `user.refreshTokens`, rotates token (detecting reuse and revoking family on theft).
     - `logout(cookieToken)`: removes refresh token hash from DB and clears cookie.
     - `verifyEmail(token)`, `forgotPassword(email)` (always returns generic `200` to avoid user enumeration), `resetPassword(token, newPassword)` (clears all refresh tokens).
     - `googleAuthRedirect()` & `googleAuthCallback(code)`: exchanges code with Google OAuth2, links/creates user (choosing safe unique username if needed), sets refresh cookie, redirects to `CLIENT_ORIGIN`.
  4. Implement `requireAuth` & `optionalAuth` middlewares in `server/src/middleware/auth.ts`.
  5. Create `server/src/controllers/user.controller.ts` & `server/src/routes/user.routes.ts` exposing `GET /api/v1/users/me` (`requireAuth`) and `GET /api/v1/users/checkName/:name` (public), and mount `/auth` and `/users` in `server/src/routes/index.ts`.
  6. Apply strict rate limits (`10 req / 15m`) on `/auth/login`, `/auth/register`, `/auth/forgot-password`.
- **Contracts:**
  - `POST /api/v1/auth/register` -> `201 { message, data: { accessToken, user } }` + `Set-Cookie: ft_refresh=...; HttpOnly; SameSite=Lax; Path=/api/v1/auth`.
  - `POST /api/v1/auth/login` -> `200 { message, data: { accessToken, user } }`.
  - `POST /api/v1/auth/refresh` -> `200 { message, data: { accessToken } }`.
- **Edge cases and failure handling:**
  - Duplicate email or username returns `409` with clear field hint.
  - Invalid/expired refresh token clears cookie and returns `401`.
  - Missing `GOOGLE_CLIENT_ID` returns `503 { message: "Google sign-in is not configured" }` cleanly on `/auth/google`.
- **Tests:** `auth.integration.spec.ts` (Supertest + `mongodb-memory-server`) tests: register -> duplicate email `409` -> duplicate username `409` -> verify email -> login -> wrong password `401` -> `/auth/refresh` rotation & reuse rejection -> forgot/reset password -> logout -> rate limit `429`.
- **Verification commands:**
  - `cd server && pnpm typecheck && pnpm lint && pnpm test`
- **Acceptance criteria:**
  - All auth endpoints have passing integration tests for success and failure paths.
  - Passwords and tokens are never stored in plaintext or logged.
- **Rollback:** `git reset --hard HEAD~1`.

---

### `P7-T02` — Build Client `/login`, `/verify-email`, `/reset-password` Pages & `AuthProvider`
- **Goal:** Create `AuthProvider` (managing access token in memory, silent refresh on boot, sign-in/sign-out, unverified email banner), `/login` page (side-by-side Register + Login forms matching Monkeytype, live username availability check, password strength rules, Google Sign-In button, Forgot Password modal), `/verify-email`, and `/reset-password` routes.
- **Fixes:** `AUD-011` (`/login`), Parity rows (Auth pages)
- **Depends on:** `P7-T01`
- **Files:**
  - Create: `client/src/shared/context/AuthProvider.tsx`, `client/src/modules/auth/pages/LoginPage.tsx`, `VerifyEmailPage.tsx`, `ResetPasswordPage.tsx`, `client/src/modules/auth/components/ForgotPasswordModal.tsx`, `VerifyBanner.tsx`, `client/src/modules/auth/pages/__tests__/LoginPage.spec.tsx`
  - Modify: `client/src/main.tsx`, `client/src/App.tsx`, `client/src/services/api-client.ts`, `client/src/shared/components/layout/navbar/Navbar.tsx`
- **Steps:**
  1. Implement `AuthProvider`: on mount calls `POST /api/v1/auth/refresh` (if fails with 401, stays signed out without error toast), then `GET /api/v1/users/me`; wires refresh callback into `api-client.ts`.
  2. Update `Navbar.tsx`: when signed out, user icon navigates to `/login`; when signed in, shows username + hover menu (`/account`, `/account-settings`, `/friends`, Sign Out) and clicking navigates to `/account`.
  3. Build `LoginPage.tsx` with Register panel (username availability debounce via `GET /api/v1/users/checkName/:name`, email, confirm email, password, confirm password) and Login panel (email, password, remember me, Forgot Password modal trigger, Google OAuth button linking `/api/v1/auth/google`).
  4. Build `VerifyEmailPage.tsx` (`?token=...`), `ResetPasswordPage.tsx` (`?token=...`), and `VerifyBanner.tsx` (with Resend Verification button).
  5. Add route guards (`ProtectedRoute` redirecting to `/login`, `GuestOnlyRoute` redirecting `/login` -> `/account`).
- **Contracts:** Signing in updates `AuthProvider` state, switches `Navbar` to authenticated user badge, and redirects to `/account` (or claims pending `lastSignedOutResult` if user confirms modal).
- **Edge cases and failure handling:** Access token kept only in React memory (not `localStorage` to mitigate XSS); refresh relies on HTTP-only cookie.
- **Tests:** `LoginPage.spec.tsx` tests form validation (mismatched passwords/emails), username availability check, successful login flow, and route redirect when already authenticated.
- **Verification commands:**
  - `cd client && pnpm test && pnpm lint && pnpm build`
- **Acceptance criteria:**
  - Users can register, login, verify email, reset password, and see authenticated state in Navbar.
- **Rollback:** `git reset --hard HEAD~1`.

---

### `P7-T03` — Implement Result Saving Endpoint (Baseline Validation) & Client Result Persistence
- **Goal:** Implement `POST /api/v1/results`, `GET /api/v1/results`, `GET /api/v1/results/last`, `GET /api/v1/results/:id`, `DELETE /api/v1/results` on server with Zod + basic server-side sanity validation, PB detection, and client automatic saving on test completion (`resultSaving: true`) + sign-out result recovery modal.
- **Fixes:** Parity rows (Result saving, PBs)
- **Depends on:** `P7-T02`
- **Files:**
  - Create: `server/src/services/pb.service.ts`, `server/src/services/result.service.ts`, `server/src/controllers/result.controller.ts`, `server/src/routes/result.routes.ts`, `server/src/__tests__/results.integration.spec.ts`, `client/src/modules/typing/components/modals/LastSignedOutResultModal.tsx`
  - Modify: `server/src/routes/index.ts`, `client/src/modules/typing/pages/Typing.tsx`, `client/src/modules/typing/pages/TypingResult.tsx`
- **Steps:**
  1. Implement `pb.service.ts`: compare `result.wpm` against `user.personalBests[mode][mode2]` matching `(language, punctuation, numbers, difficulty, lazyMode)` for non-bailed-out `time`/`words`/`quote` modes (checking `funbox` `canGetPb`).
  2. Implement `result.service.ts`: validate `CompletedResult` (`testDuration >= 1`, minimum lengths `time >= 15` or `words >= 10`, `wpm`/`rawWpm`/`acc` consistency with `charStats`, duplicate result hash prevention within 5s), increment `User.typingStats` & `PublicStat`, insert `Result`, return `{ insertedId, isPb, tagPbs }`.
  3. Implement `GET /api/v1/results` with pagination (`limit`, `offset`, `onOrAfterTimestamp`).
  4. On client test completion, if authenticated and `config.resultSaving` and `resultData.check === "ok"`, automatically `POST /api/v1/results` and render PB crown badge (`isPb`) + confetti on `TypingResult`; if unauthenticated, save to `localStorage` (`lastSignedOutResult`) and offer `"Sign in to save your result"` + `LastSignedOutResultModal` after login.
- **Contracts:** `POST /api/v1/results` -> `201 { message: "Result saved", data: { insertedId, isPb, tagPbs, xp: 0, xpBreakdown: {}, streak: ... } }`.
- **Edge cases and failure handling:** Network failure when saving result shows `"Retry save"` button on `TypingResult` without losing result state; server rejects forged `wpm` that contradicts `charStats` & `testDuration` (`422`).
- **Tests:** `results.integration.spec.ts` verifies saving valid result, PB detection, rejecting unauthenticated (`401`), rejecting too-short (`422`), rejecting impossible `wpm` vs `charStats` (`422`), and pagination on `GET /api/v1/results`.
- **Verification commands:**
  - `cd server && pnpm test && cd ../client && pnpm test`
- **Acceptance criteria:**
  - Completed tests save to MongoDB for logged-in users and mark PBs accurately.
  - Signed-out results can be claimed once after signing in.
- **Rollback:** `git reset --hard HEAD~1`.

---

### `P7-T04` — Implement Bidirectional Config Sync (`GET/PATCH/DELETE /api/v1/configs`)
- **Goal:** Sync client configuration with MongoDB on login and debounce config updates (`PATCH /api/v1/configs`) when authenticated, with conflict/offline handling.
- **Fixes:** Parity rows (Config sync)
- **Depends on:** `P7-T03`
- **Files:**
  - Create: `server/src/controllers/config.controller.ts`, `server/src/routes/config.routes.ts`, `server/src/__tests__/configs.integration.spec.ts`
  - Modify: `server/src/routes/index.ts`, `client/src/shared/context/ConfigProvider.tsx`
- **Steps:**
  1. Implement `GET /api/v1/configs`, `PATCH /api/v1/configs` (validated via `PartialConfigSchema`), and `DELETE /api/v1/configs` (resets server config to `DEFAULT_CONFIG`).
  2. In `ConfigProvider.tsx`, when `user` signs in, fetch server config and apply it (merging cleanly with `DEFAULT_CONFIG`), and debounce `PATCH /api/v1/configs` (500ms) on subsequent config changes while signed in.
- **Contracts:** `PATCH /api/v1/configs` with `{ theme: "dracula", time: 60 }` returns `200` and persists across sessions/browsers.
- **Edge cases and failure handling:** Unknown config keys return `422`; offline/failed `PATCH` retains local config and surfaces subtle sync warning without reverting user's change.
- **Tests:** `configs.integration.spec.ts` tests `GET`, `PATCH`, unknown-key `422` rejection, and `DELETE` reset; client test verifies debounced sync call on config update.
- **Verification commands:**
  - `cd server && pnpm test && cd ../client && pnpm test && pnpm build`
- **Acceptance criteria:**
  - User settings sync seamlessly across login sessions.
- **Rollback:** `git reset --hard HEAD~1`.
