# Phase 3: Shared Types, API Contract, Data Models & Error Handling

**Phase Goal:** Define complete `@fizztype/shared` Zod schemas and API DTOs, implement MongoDB/Mongoose connection and all 13 Mongoose schemas with indexes, optional Redis/memory cache adapter, typed server error classes, and centralized Express error/validation middleware.

---

### `P3-T01` — Define Complete `@fizztype/shared` Zod Schemas & API Contracts
- **Goal:** Create strict Zod v4 schemas and inferred TypeScript types for Config, TestResult, CompletedResult, User, Tag, Preset, Quote, Connection, InboxMessage, ApeKey, LeaderboardEntry, PublicStats, and API error envelopes.
- **Fixes:** Parity rows (Shared contracts & server schemas)
- **Depends on:** `P2-T06`
- **Files:**
  - Create: `shared/src/schemas/shared.ts`, `shared/src/schemas/config.ts`, `shared/src/schemas/result.ts`, `shared/src/schemas/user.ts`, `shared/src/schemas/quote.ts`, `shared/src/schemas/leaderboard.ts`, `shared/src/schemas/connection.ts`, `shared/src/schemas/ape-key.ts`, `shared/src/schemas/public.ts`, `shared/src/api/errors.ts`, `shared/src/api/contracts.ts`, `shared/src/__tests__/schemas.spec.ts`
  - Modify: `shared/src/index.ts`
- **Steps:**
  1. Implement `shared/src/schemas/shared.ts`: `ModeSchema` (`"time"|"words"|"quote"|"zen"|"custom"`), `DifficultySchema` (`"normal"|"expert"|"master"`), `CustomTextSettingsSchema`, `PersonalBestSchema`, `PersonalBestsSchema`.
  2. Implement `shared/src/schemas/config.ts`: complete `ConfigSchema` (`.strict()`) covering all 8 Monkeytype settings groups (test, behavior, input, sound, caret, appearance, theme, hideElements, plus `accountChart`, `customThemeColors`), `PartialConfigSchema`, `DEFAULT_CONFIG` constant.
  3. Implement `shared/src/schemas/result.ts`: `CharStatsSchema` (`[number, number, number, number]`), `ChartDataSchema` (`{ wpm, burst, err }`), `EventLogSchema`, `CompletedResultSchema`, `ResultSchema`, `AddResultRequestSchema`, `AddResultResponseSchema`.
  4. Implement `user.ts`, `quote.ts`, `leaderboard.ts`, `connection.ts`, `ape-key.ts`, `public.ts`.
  5. Implement `shared/src/api/errors.ts` (`ApiErrorCode`, `ApiResponse<T>`, `ValidationErrorResponse`) and `contracts.ts` (typed endpoint path/method/payload maps).
  6. Re-export all schemas/types from `shared/src/index.ts`.
- **Contracts:** `ConfigSchema.parse(DEFAULT_CONFIG)` passes; unknown keys are rejected by `.strict()`.
- **Edge cases and failure handling:** Enforce finite non-negative bounds on `wpm <= 500`, `rawWpm <= 600`, `acc` in `[0, 100]`, `consistency` in `[0, 100]`, `colorHex` regex `/^#([0-9a-f]{3}|[0-9a-f]{6})$/i`, `customBackground` URL rejecting `javascript:` or non-http(s) schemes.
- **Tests:** `shared/src/__tests__/schemas.spec.ts` tests valid/invalid `Config`, `CompletedResult`, `User` name/email, `Quote` submission, and `CustomBackground` XSS URL rejection.
- **Verification commands:**
  - `pnpm --filter @fizztype/shared build && pnpm --filter @fizztype/shared test`
- **Acceptance criteria:**
  - All schemas build and pass strict unit tests with valid and invalid payloads.
  - Zero `any` types in `shared/src/`.
- **Rollback:** `git reset --hard HEAD~1`.

---

### `P3-T02` — Implement Server Error Handling, Request Logging, Rate Limiter & Validation Middleware
- **Goal:** Build `AppError` hierarchy, async route wrapper, Zod `validate({ body, query, params })` middleware returning `422 { message, validationErrors }`, `requestId` middleware, Pino structured logger (redacting `authorization`/`cookie`/`password`), and rate-limiter middleware (Redis or in-memory store).
- **Fixes:** `AUD-025` (logging/validation/error handling)
- **Depends on:** `P3-T01`
- **Files:**
  - Create: `server/src/config/logger.ts`, `server/src/config/redis.ts`, `server/src/middleware/request-id.ts`, `server/src/middleware/error.ts`, `server/src/middleware/validate.ts`, `server/src/middleware/rate-limit.ts`, `server/src/utils/app-error.ts`, `server/src/utils/api-response.ts`, `server/src/__tests__/middleware.spec.ts`
  - Modify: `server/src/app.ts`
- **Steps:**
  1. Create `server/src/config/logger.ts` with Pino redacting `req.headers.authorization`, `req.headers.cookie`, `*.password`, `*.token`.
  2. Create `server/src/utils/app-error.ts` (`AppError` with `statusCode`, `code`, `expose`) and `api-response.ts` (`ok(res, message, data, status = 200)`).
  3. Create `server/src/middleware/validate.ts` running `schema.safeParse`, mapping Zod issues to `"\"path\" message"` strings, and returning `422 { message: "Validation failed", validationErrors }`.
  4. Create `server/src/middleware/error.ts` handling `AppError`, Mongoose duplicate key `11000` -> `409`, `CastError` -> `400`, invalid JSON -> `400`, and unexpected errors -> `500` (with generic message in production).
  5. Create `server/src/config/redis.ts` + `rate-limit.ts` supporting `REDIS_URL` when set and deterministic `MemoryStore` fallback otherwise.
  6. Wire middlewares in `server/src/app.ts`.
- **Contracts:** Any thrown `AppError(401, "UNAUTHORIZED", "Authentication required")` produces `401 { message: "Authentication required", code: "UNAUTHORIZED", data: null }`. Invalid payload produces `422 { message, validationErrors }`.
- **Edge cases and failure handling:** Unhandled promise rejections in Express 5 async handlers automatically route to `errorMiddleware`; malformed JSON body returns `400` instead of `500`.
- **Tests:** `server/src/__tests__/middleware.spec.ts` verifies `422` validation formatting, `400` malformed JSON, `409` duplicate key mapping, `500` hiding internal details when `NODE_ENV=production`, and `429` rate limit trigger.
- **Verification commands:**
  - `cd server && pnpm typecheck && pnpm lint && pnpm test`
- **Acceptance criteria:**
  - All middleware tests pass.
  - Sensitive headers/passwords are never logged.
- **Rollback:** `git reset --hard HEAD~1`.

---

### `P3-T03` — Implement MongoDB Connection & All Mongoose Models with Indexes
- **Goal:** Create `db.ts` connection manager (with reconnect/graceful shutdown) and all 13 Mongoose models (`User`, `Result`, `Config`, `Preset`, `Quote`, `QuoteRating`, `Report`, `Connection`, `InboxMessage`, `ApeKey`, `LeaderboardEntry`, `AnticheatLog`, `PublicStat`) with strict schemas and production indexes.
- **Fixes:** Server data layer (overview Section 3)
- **Depends on:** `P3-T02`
- **Files:**
  - Create: `server/src/config/db.ts`, `server/src/models/User.ts`, `Result.ts`, `Config.ts`, `Preset.ts`, `Quote.ts`, `QuoteRating.ts`, `Report.ts`, `Connection.ts`, `InboxMessage.ts`, `ApeKey.ts`, `LeaderboardEntry.ts`, `AnticheatLog.ts`, `PublicStat.ts`, `server/src/models/index.ts`, `server/src/__tests__/models.spec.ts`
  - Modify: `server/src/config/env.ts`, `server/src/server.ts`, `server/src/controllers/health.controller.ts`
- **Steps:**
  1. Update `env.ts` to validate `MONGO_URI` (optional only if `SKIP_DB=true` in unit health check, required in standard start) and `REDIS_URL` (optional).
  2. Implement `db.ts`: `connectDb(uri)`, `disconnectDb()`, `getDbStatus()`, `mongoose.set("sanitizeFilter", true)`.
  3. Create all 13 Mongoose models matching Section 3 of `00-overview.md`, adding `select: false` on `passwordHash`, `verificationTokenHash`, `resetTokenHash`, `refreshTokens`, and `keyHash`.
  4. Update `GET /api/v1/health` to report `db: getDbStatus()`.
  5. Update `server.ts` to connect MongoDB before `app.listen` and handle `SIGINT`/`SIGTERM` cleanly.
- **Contracts:** `User` enforces unique `email` and `nameLower`; `ApeKey` enforces unique `keyHash`; `QuoteRating` enforces unique `(quoteId, uid)`; `Connection` enforces unique `(initiatorUid, receiverUid)`.
- **Edge cases and failure handling:** Duplicate email/username throws Mongo `11000` caught by error middleware (`409`); `Connection` prevents self-friend via pre-validate hook (`initiatorUid.equals(receiverUid)`).
- **Tests:** `server/src/__tests__/models.spec.ts` (using `mongodb-memory-server`) tests CRUD, unique index enforcement (`11000`), `select: false` exclusion of `passwordHash`, and pre-validate guards.
- **Verification commands:**
  - `cd server && pnpm typecheck && pnpm lint && pnpm test && pnpm build`
- **Acceptance criteria:**
  - All 13 models instantiate, build indexes cleanly in `mongodb-memory-server`, and pass schema tests.
  - `server` starts and shuts down gracefully on `SIGINT`/`SIGTERM`.
- **Rollback:** `git reset --hard HEAD~1`.

---

### `P3-T04` — Create Shared Error/API Client Wrapper & Seed Baseline Public Stats/Quotes
- **Goal:** Create typed `apiClient` in `client/src/services/api-client.ts` matching server response envelopes + automatic token refresh hook point, and create idempotent DB seed script for initial public stats & sample public-domain quotes.
- **Fixes:** Client/server API integration foundation
- **Depends on:** `P3-T03`
- **Files:**
  - Create: `client/src/services/api-client.ts`, `client/src/services/__tests__/api-client.spec.ts`, `server/src/scripts/seed.ts`, `server/src/routes/index.ts`, `server/src/routes/health.routes.ts`
  - Modify: `server/src/app.ts`, `server/package.json`
- **Steps:**
  1. Create `server/src/routes/health.routes.ts` and `server/src/routes/index.ts` mounting `/api/v1` router cleanly.
  2. Create `server/src/scripts/seed.ts` (idempotent `upsert`) initializing `PublicStat` (`_id: "global"`) and starter public-domain quotes (`approved: true`) with documented sources.
  3. Add `"seed": "tsx src/scripts/seed.ts"` to `server/package.json`.
  4. Create `client/src/services/api-client.ts` using native `fetch` with `credentials: "include"`, `Authorization: Bearer <token>` injection, typed `ApiClientError`, and single-flight refresh hook.
- **Contracts:** `apiClient.get<T>(path)` parses `{ message, data }` and throws `ApiClientError(status, code, message, validationErrors)` on non-2xx.
- **Edge cases and failure handling:** Network failure or non-JSON 502 error produces `ApiClientError(0 | 502, "NETWORK_ERROR", ...)` without crashing UI.
- **Tests:** `client/src/services/__tests__/api-client.spec.ts` mocks `fetch` for 200 JSON, 422 validation errors, 401 refresh retry, and network error; `server` test runs seed script idempotently twice in `mongodb-memory-server`.
- **Verification commands:**
  - `pnpm --filter @fizztype/shared test`
  - `pnpm --filter server test`
  - `pnpm --filter client test`
- **Acceptance criteria:**
  - Seed script is idempotent.
  - `apiClient` tests pass for success, 422, 401, and network errors.
- **Rollback:** `git reset --hard HEAD~1`.
