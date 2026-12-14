# FizzType Implementation Plan Overview (`docs/plan/00-overview.md`)

**Target:** Feature and UX parity with Monkeytype (`https://monkeytype.com`) under the **FizzType** brand, preserving the React 19 + TypeScript + Vite 8 + Tailwind CSS v4 client and Express 5 + Mongoose + Zod server stack.

---

## 1. Target Architecture

```mermaid
flowchart TB
  subgraph Workspace ["pnpm Monorepo Workspace"]
    Shared["@fizztype/shared (shared/)\n• Zod Schemas (Config, Result, User, Quote, Leaderboard)\n• Pure Typing Scoring Engine (countChars, kogasa, wpm, raw, acc)\n• Word/Number/Punctuation & Funbox Metadata\n• API Request/Response Types & Constants"]
    Client["client/ (React 19 + Vite 8 + Tailwind v4)"]
    Server["server/ (Express 5 + Mongoose 9 + Zod 4)"]
    Shared --> Client
    Shared --> Server
  end

  subgraph ClientLayers ["Client Architecture"]
    Router["React Router v7 (App Routes + 404 + Auth Guards)"]
    Contexts["Providers: Theme, Config, Auth, TypingEngine, Audio, Alerts, CommandLine"]
    Engine["Pure Engine + Hidden <textarea> Input + rAF Timer + Smooth Caret"]
    UI["Pages: Test, Result, Settings, Account, AccountSettings, Leaderboards, Profile, Friends, About, Legal, 404"]
    APIClient["Typed Fetch Client (/api/v1) + Refresh Token Queue"]
    Router --> Contexts --> UI
    Engine --> UI
    Contexts --> APIClient
  end

  subgraph ServerLayers ["Server Architecture (/api/v1)"]
    MW["Helmet -> CORS -> RequestId -> JSON -> Auth (JWT / ApiKey) -> RateLimiter -> Zod Validator"]
    Routes["Routers: auth, users, configs, presets, results, leaderboards, quotes, connections, apeKeys, public, admin, health"]
    Services["Services: ScoringVerifier, AntiCheat, PB/Streak/XP, LeaderboardCache, Mailer"]
    DAL["Mongoose Models + Indexes"]
    MW --> Routes --> Services --> DAL
  end

  subgraph Infra ["Data & External"]
    Mongo[(MongoDB)]
    Redis[(Redis Optional / Memory Fallback)]
    Google[Google OAuth 2.0]
    SMTP[SMTP / Dev Console]
  end

  APIClient -->|HTTPS / Proxy /api/v1| MW
  DAL --> Mongo
  Services --> Redis
  Services --> Google
  Services --> SMTP
```

---

## 2. Target Folder Structure

```text
FizzType/
├── .github/workflows/ci.yml
├── pnpm-workspace.yaml
├── vercel.json
├── package.json
├── docs/
│   ├── AUDIT.md
│   ├── PARITY_MATRIX.md
│   ├── QUESTIONS.md
│   ├── DECISIONS.md
│   ├── PROGRESS.md
│   ├── ASSETS_LICENSES.md
│   └── plan/ (00-overview.md, phase-02.md .. phase-12.md)
├── shared/
│   ├── package.json
│   ├── tsconfig.json
│   └── src/
│       ├── index.ts
│       ├── schemas/ (config.ts, result.ts, user.ts, quote.ts, leaderboard.ts, connection.ts, ape-key.ts, public.ts)
│       ├── scoring/ (chars.ts, numbers.ts, stats.ts, event-log.ts)
│       ├── typing/ (funbox.ts, layouts.ts, languages.ts, punctuation.ts)
│       └── api/ (contracts.ts, errors.ts)
├── client/
│   ├── index.html
│   ├── package.json
│   ├── vite.config.ts
│   ├── vitest.config.ts
│   ├── playwright.config.ts
│   ├── public/ (favicon.svg, manifest.webmanifest, wordlists/, quotes/)
│   └── src/
│       ├── main.tsx
│       ├── App.tsx
│       ├── index.css
│       ├── config/ (app-config.ts, change-logs.ts, default-config.ts)
│       ├── services/ (api-client.ts, storage.ts, audio-synth.ts, screenshot.ts)
│       ├── shared/
│       │   ├── context/ (ThemeProvider.tsx, ConfigProvider.tsx, AuthProvider.tsx, AlertsProvider.tsx, CommandLineProvider.tsx)
│       │   ├── themes/ (themes.ts, custom-theme.ts)
│       │   └── components/ (layout/, ui/, modals/)
│       └── modules/
│           ├── typing/ (engine/, components/, hooks/, pages/)
│           ├── settings/ (components/, pages/)
│           ├── account/ (components/, pages/)
│           ├── auth/ (components/, pages/)
│           ├── leaderboards/ (components/, pages/)
│           ├── profile/ (components/, pages/)
│           ├── friends/ (components/, pages/)
│           ├── about/ (pages/)
│           └── legal/ (pages/, constants/)
└── server/
    ├── .env.example
    ├── package.json
    ├── tsconfig.json
    ├── vitest.config.ts
    └── src/
        ├── server.ts
        ├── app.ts
        ├── config/ (env.ts, db.ts, redis.ts, logger.ts)
        ├── middleware/ (auth.ts, ape-key-auth.ts, error.ts, rate-limit.ts, validate.ts, request-id.ts, require-admin.ts)
        ├── models/ (User.ts, Result.ts, Config.ts, Preset.ts, Quote.ts, QuoteRating.ts, Report.ts, Connection.ts, InboxMessage.ts, ApeKey.ts, PublicStat.ts, AnticheatLog.ts)
        ├── services/ (auth.service.ts, mail.service.ts, result.service.ts, anticheat.service.ts, pb.service.ts, xp.service.ts, leaderboard.service.ts, quote.service.ts)
        ├── controllers/ (auth, users, configs, presets, results, leaderboards, quotes, connections, ape-keys, public, admin, health)
        ├── routes/ (index.ts + domain routers)
        ├── jobs/ (leaderboard-refresh.job.ts)
        └── __tests__/ (unit/, integration/)
```

---

## 3. Data Models (MongoDB / Mongoose)

1. **`User` (`users`):**
   - `_id`: `ObjectId`, `name`: `string` (unique, case-insensitive `nameLower` index, 1–16 chars `[a-zA-Z0-9_-]`), `email`: `string` (unique lowercase index), `passwordHash`: `string | null`, `googleId`: `string | null` (sparse unique), `emailVerified`: `boolean`, `verificationTokenHash`: `string | null`, `resetTokenHash`: `string | null`, `resetTokenExpiresAt`: `Date | null`, `refreshTokens`: `[{ tokenHash, expiresAt, createdAt }]`
   - `xp`: `number` (default 0), `streak`: `{ length: number, maxLength: number, lastResultTimestamp: number, hourOffset: number }`, `typingStats`: `{ startedTests: number, completedTests: number, timeTyping: number }`
   - `personalBests`: `{ time: Record<string, PersonalBest[]>, words: Record<string, PersonalBest[]>, quote: Record<string, PersonalBest[]>, custom: Record<string, PersonalBest[]>, zen: Record<string, PersonalBest[]> }`
   - `tags`: `[{ _id: ObjectId, name: string, personalBests: ... }]`
   - `resultFilterPresets`: `[{ _id: ObjectId, name: string, ...filters }]`
   - `profileDetails`: `{ bio: string, keyboard: string, socialProfiles: { github?: string, twitter?: string, website?: string } }`, `badges`: `[{ id: number, selected: boolean }]`
   - `blockedUids`: `ObjectId[]`, `lbOptOut`: `boolean`, `banned`: `boolean`, `role`: `"user" | "moderator" | "admin"`, `discordId`: `null` (reserved), `addedAt`: `Date`
   - **Indexes:** `{ email: 1 }` unique, `{ nameLower: 1 }` unique, `{ googleId: 1 }` sparse unique, `{ xp: -1 }`.

2. **`Result` (`results`):**
   - `_id`: `ObjectId`, `uid`: `ObjectId` (ref User), `wpm`: `number`, `rawWpm`: `number`, `acc`: `number`, `consistency`: `number`, `keyConsistency`: `number`, `charStats`: `[number, number, number, number]`, `charTotal`: `number`, `mode`: `"time" | "words" | "quote" | "zen" | "custom"`, `mode2`: `string`, `language`: `string`, `punctuation`: `boolean`, `numbers`: `boolean`, `difficulty`: `"normal" | "expert" | "master"`, `funbox`: `string[]`, `lazyMode`: `boolean`, `blindMode`: `boolean`, `bailedOut`: `boolean`, `testDuration`: `number`, `afkDuration`: `number`, `incompleteTestSeconds`: `number`, `restartCount`: `number`, `tags`: `ObjectId[]`, `chartData`: `{ wpm: number[], burst: number[], err: number[] }`, `isPb`: `boolean`, `quoteLength`: `number`, `timestamp`: `number`
   - **Indexes:** `{ uid: 1, timestamp: -1 }`, `{ mode: 1, mode2: 1, language: 1, wpm: -1 }`, `{ timestamp: -1 }`.

3. **`Config` (`configs`):** `_id`, `uid` (unique), `config`: full `Config` object validated by `ConfigSchema`, `updatedAt`.
4. **`Preset` (`presets`):** `_id`, `uid`, `name`, `settingGroups: string[] | null`, `config: PartialConfig`. Index `{ uid: 1 }`.
5. **`Quote` (`quotes`):** `_id`, `numericId` (unique), `language`, `text`, `source`, `length`: `number`, `group`: `0|1|2|3`, `approved`: `boolean`, `submittedBy`: `ObjectId | null`, `ratingSum`: `number`, `ratingCount`: `number`, `createdAt`. Indexes: `{ language: 1, group: 1, approved: 1 }`, text index `{ text: "text", source: "text" }`.
6. **`QuoteRating` (`quote_ratings`):** `_id`, `quoteId`, `uid`, `rating` (1–5). Unique index `{ quoteId: 1, uid: 1 }`.
7. **`Report` (`reports`):** `_id`, `type`: `"quote" | "user"`, `targetId`: `string`, `reporterUid`: `ObjectId`, `reason`: `string`, `comment`: `string`, `status`: `"open" | "resolved" | "dismissed"`, `createdAt`.
8. **`Connection` (`connections`):** `_id`, `initiatorUid`, `receiverUid`, `status`: `"pending" | "accepted" | "blocked"`, `createdAt`, `updatedAt`. Unique index `{ initiatorUid: 1, receiverUid: 1 }`.
9. **`InboxMessage` (`inbox_messages`):** `_id`, `uid` (null for global PSA), `type`: `"announcement" | "friend_request" | "system" | "badge"`, `title`, `body`, `read`: `boolean`, `rewards`: `{ xp?: number, badgeId?: number }`, `createdAt`. Index `{ uid: 1, createdAt: -1 }`.
10. **`ApeKey` (`ape_keys`):** `_id`, `uid`, `name`, `keyHash` (SHA-256), `keyPrefix` (first 8 chars), `enabled`: `boolean`, `lastUsedOn`: `Date | null`, `createdOn`: `Date`. Indexes: `{ uid: 1 }`, `{ keyHash: 1 }` unique.
11. **`LeaderboardEntry` (`leaderboard_entries`):** `_id`, `boardKey` (e.g. `allTime:time:15:english`, `daily:time:15:english:2026-12-14`, `weeklyXp:2026-W50`), `uid`, `name`, `wpm`, `raw`, `acc`, `consistency`, `xp`, `timestamp`, `rank`. Indexes: `{ boardKey: 1, wpm: -1 }`, `{ boardKey: 1, xp: -1 }`, `{ boardKey: 1, uid: 1 }` unique.
12. **`AnticheatLog` (`anticheat_logs`):** `_id`, `uid`, `reason`, `details`, `timestamp`.
13. **`PublicStat` (`public_stats`):** `_id: "global"`, `testsStarted`, `testsCompleted`, `timeTyping`, `speedHistogram`: `Record<string, number>`.

---

## 4. Full API Contract (`/api/v1`)

All responses use JSON envelope: `{ message: string, data: T | null }` (with `{ message, validationErrors?: string[] }` on `422` and `{ message, code }` on `4xx/5xx`).

### Health & Public
- `GET /api/v1/health` -> `200 { status: "ok", db: "connected" | "disconnected", uptime, version }`
- `GET /api/v1/public/stats` -> `200 { testsStarted, testsCompleted, timeTyping }`
- `GET /api/v1/public/speedHistogram?language=english&mode=time&mode2=60` -> `200 Record<string, number>`
- `GET /api/v1/public/typingStats` (also accessible via `X-Api-Key` ApeKey) -> `200`
- `GET /api/v1/psas` -> `200 Announcement[]`

### Auth (`/api/v1/auth`)
- `POST /api/v1/auth/register` (`{ name, email, password }`) -> `201 { accessToken, user }` + sets `refreshToken` HTTP-only cookie; sends verification email
- `POST /api/v1/auth/login` (`{ email, password }`) -> `200 { accessToken, user }` + cookie
- `POST /api/v1/auth/refresh` (reads cookie) -> `200 { accessToken }`
- `POST /api/v1/auth/logout` -> `200 { message }` + clears cookie
- `GET /api/v1/auth/google` -> `302` redirect to Google OAuth consent
- `GET /api/v1/auth/google/callback` -> `302` sets refresh cookie & redirects to `/`
- `POST /api/v1/auth/verify-email` (`{ token }`) -> `200`
- `POST /api/v1/auth/resend-verification` (Auth) -> `200`
- `POST /api/v1/auth/forgot-password` (`{ email }`) -> `200` (generic non-enumerating message)
- `POST /api/v1/auth/reset-password` (`{ token, password }`) -> `200`

### Users & Account Settings (`/api/v1/users`)
- `GET /api/v1/users/me` (Auth) -> `200 UserProfileData`
- `GET /api/v1/users/checkName/:name` -> `200 { available: boolean }`
- `PATCH /api/v1/users/name` (Auth, `{ name, password? }`) -> `200`
- `PATCH /api/v1/users/email` (Auth, `{ email, password }`) -> `200`
- `PATCH /api/v1/users/password` (Auth, `{ currentPassword, newPassword }`) -> `200`
- `POST /api/v1/users/password` (Auth, `{ newPassword }` for Google-only accounts) -> `200`
- `DELETE /api/v1/users/auth/google` (Auth) -> `200`
- `PATCH /api/v1/users/profile` (Auth, `{ bio, keyboard, socialProfiles, selectedBadgeId }`) -> `200`
- `GET /api/v1/users/:uidOrName/profile` -> `200 PublicUserProfile`
- `PATCH /api/v1/users/leaderboardOptOut` (Auth, `{ lbOptOut: boolean }`) -> `200`
- `POST /api/v1/users/streakHourOffset` (Auth, `{ offset: number }`) -> `200`
- `POST /api/v1/users/reset` (Auth, `{ password }`) -> `200` (clears results, PBs, XP, streak)
- `DELETE /api/v1/users/me` (Auth, `{ password }`) -> `200` (deletes account)
- `POST /api/v1/users/tags` (Auth, `{ tagName }`) -> `201 Tag`
- `PATCH /api/v1/users/tags` (Auth, `{ tagId, newName }`) -> `200`
- `DELETE /api/v1/users/tags/:tagId` (Auth) -> `200`
- `DELETE /api/v1/users/tags/:tagId/personalBests` (Auth) -> `200`
- `POST /api/v1/users/resultFilterPresets` (Auth) -> `201`
- `DELETE /api/v1/users/resultFilterPresets/:id` (Auth) -> `200`
- `GET /api/v1/users/inbox` (Auth) -> `200 InboxMessage[]`
- `PATCH /api/v1/users/inbox` (Auth, `{ readIds, deleteIds }`) -> `200`
- `POST /api/v1/users/block` (Auth, `{ targetUid }`) -> `200`
- `DELETE /api/v1/users/block/:targetUid` (Auth) -> `200`
- `POST /api/v1/users/report` (Auth, `{ uid, reason, comment }`) -> `201`
- `DELETE /api/v1/users/personalBests` (Auth, `{ mode, mode2? }`) -> `200`

### Config & Presets (`/api/v1/configs`, `/api/v1/presets`)
- `GET /api/v1/configs` (Auth) -> `200 Config`
- `PATCH /api/v1/configs` (Auth, `PartialConfig`) -> `200 Config`
- `DELETE /api/v1/configs` (Auth) -> `200 Config` (resets to default)
- `GET /api/v1/presets` (Auth) -> `200 Preset[]`
- `POST /api/v1/presets` (Auth, `{ name, config, settingGroups? }`) -> `201 Preset`
- `PATCH /api/v1/presets/:id` (Auth) -> `200 Preset`
- `DELETE /api/v1/presets/:id` (Auth) -> `200`

### Results (`/api/v1/results`)
- `POST /api/v1/results` (Auth, `{ result: CompletedResult, eventLog?: CompressedEventLog }`) -> `201 { isPb, tagPbs, insertedId, xp, xpBreakdown, streak }`
- `GET /api/v1/results?limit=50&offset=0&onOrAfterTimestamp=...` (Auth) -> `200 Result[]`
- `GET /api/v1/results/last` (Auth) -> `200 Result`
- `GET /api/v1/results/:id` (Auth) -> `200 Result`
- `PATCH /api/v1/results/tags` (Auth, `{ resultId, tagIds }`) -> `200 { tagPbs }`
- `DELETE /api/v1/results` (Auth, deletes all user results) -> `200`

### Leaderboards (`/api/v1/leaderboards`)
- `GET /api/v1/leaderboards?type=allTime|daily|weeklyXp&mode=time&mode2=15|60&language=english&friendsOnly=false&page=0&pageSize=50` -> `200 { entries, total, minWpm }`
- `GET /api/v1/leaderboards/rank?...` (Auth) -> `200 { rank, entry }`

### Quotes (`/api/v1/quotes`)
- `GET /api/v1/quotes?language=english&groups=0,1&search=...&page=0` -> `200 { quotes, total }`
- `GET /api/v1/quotes/:id/rating` -> `200 { average, count, userRating? }`
- `POST /api/v1/quotes` (Auth, `{ text, source, language }`) -> `201` (pending approval)
- `POST /api/v1/quotes/rate` (Auth, `{ quoteId, rating }`) -> `200 { average, count }`
- `POST /api/v1/quotes/report` (Auth, `{ quoteId, reason, comment }`) -> `201`
- `POST /api/v1/users/favoriteQuotes` (Auth, `{ language, quoteId }`) -> `200`
- `DELETE /api/v1/users/favoriteQuotes` (Auth, `{ language, quoteId }`) -> `200`

### Friends / Connections (`/api/v1/connections`)
- `GET /api/v1/connections` (Auth) -> `200 Connection[]`
- `POST /api/v1/connections` (Auth, `{ receiverName }`) -> `201 Connection`
- `PATCH /api/v1/connections/:id` (Auth, `{ status: "accepted" | "rejected" }`) -> `200`
- `DELETE /api/v1/connections/:id` (Auth) -> `200`

### Public API Keys (`/api/v1/ape-keys`, `/api/v1/public/api/...`)
- `GET /api/v1/ape-keys` (Auth) -> `200 ApeKeySummary[]`
- `POST /api/v1/ape-keys` (Auth, `{ name, enabled }`) -> `201 { apeKey, fullKey }` (shown once)
- `PATCH /api/v1/ape-keys/:id` (Auth, `{ name?, enabled? }`) -> `200`
- `DELETE /api/v1/ape-keys/:id` (Auth) -> `200`
- Public ApeKey-authenticated (`Authorization: ApeKey <key>`): `GET /api/v1/results/last`, `GET /api/v1/users/personalBests`, `GET /api/v1/users/stats`

### Moderation / Admin (`/api/v1/admin`)
- `GET /api/v1/admin/quotes/pending` (Mod/Admin) -> `200 Quote[]`
- `POST /api/v1/admin/quotes/:id/approve` (Mod/Admin) -> `200`
- `POST /api/v1/admin/quotes/:id/reject` (Mod/Admin) -> `200`
- `GET /api/v1/admin/reports` (Mod/Admin) -> `200 Report[]`
- `PATCH /api/v1/admin/reports/:id` (Mod/Admin, `{ status }`) -> `200`
- `POST /api/v1/admin/users/:uid/ban` (Admin, `{ banned, reason }`) -> `200`

---

## 5. Client Route Map

| Path | Page Component | Layout | Access |
|---|---|---|---|
| `/` | `TypingPage` (Test + Result view) | `MainLayout` | Public (`?testSettings=` & `?customTheme=` supported) |
| `/settings` | `SettingsPage` | `MainLayout` | Public (syncs if signed in) |
| `/leaderboards` | `LeaderboardPage` | `MainLayout` | Public (friends filter & own rank require auth) |
| `/about` | `AboutPage` | `MainLayout` | Public |
| `/login` | `LoginPage` | `MainLayout` | Public (redirects to `/account` if signed in) |
| `/verify-email` | `VerifyEmailPage` | `MainLayout` | Public |
| `/reset-password` | `ResetPasswordPage` | `MainLayout` | Public |
| `/account` | `AccountPage` | `MainLayout` | Protected (redirects to `/login`) |
| `/account-settings` | `AccountSettingsPage` | `MainLayout` | Protected (redirects to `/login`) |
| `/friends` | `FriendsPage` | `MainLayout` | Protected (redirects to `/login`) |
| `/profile` | `ProfileSearchPage` | `MainLayout` | Public |
| `/profile/:username` | `ProfilePage` | `MainLayout` | Public |
| `/terms-of-service` | `TermsOfService` | `PlainLayout` | Public |
| `/privacy-policy` | `PrivacyPolicy` | `PlainLayout` | Public |
| `/security-policy` | `Security` | `PlainLayout` | Public |
| `*` | `NotFoundPage` (404) | `MainLayout` | Public |

---

## 6. Design Tokens (Semantic CSS Variables)

Every theme defines 10 semantic CSS custom properties on `:root` (`document.documentElement`), mapped into Tailwind v4 `@theme`:
- `--bg-color` (`--color-bg`): Page background
- `--main-color` (`--color-main`): Accent / active selector / timer / primary brand highlight
- `--caret-color` (`--color-caret`): Caret color (defaults to `--main-color` if theme omits)
- `--sub-color` (`--color-sub`): Muted text / untyped words / secondary icons
- `--sub-alt-color` (`--color-sub-alt`): Card / bar / modal secondary background
- `--text-color` (`--color-text`): Correctly typed letters / primary foreground copy
- `--error-color` (`--color-error`): Incorrect typed letters / danger buttons
- `--error-extra-color` (`--color-error-extra`): Extra typed characters beyond word end
- `--colorful-error-color` (`--color-colorful-error`): Error color when `colorfulMode` is on
- `--colorful-error-extra-color` (`--color-colorful-error-extra`): Extra error color when `colorfulMode` is on

---

## 7. Test Strategy

| Layer | Tooling | Scope & Target |
|---|---|---|
| **Shared Unit Tests** | `vitest` (`shared/`) | `countChars`, `calculateWpm`, `kogasa`, `getResultStats`, `getBurstHistory`, `getAccuracy`, Zod `ConfigSchema` & `ResultSchema`, funbox compatibility, punctuation/number generators |
| **Client Unit & Component Tests** | `vitest` + `@testing-library/react` + `@testing-library/user-event` + `jsdom` | Typing hooks, input composition, caret modes, stop-on-error, confidence mode, command line filtering, settings persistence, theme resolution |
| **Server Unit & Integration Tests** | `vitest` + `supertest` + `mongodb-memory-server` | Every endpoint (success + 400/401/403/404/409/422/429 failure paths), auth tokens/cookies, anti-cheat rejections, PBs/XP/streaks, leaderboards, quotes, connections, ApeKeys |
| **End-to-End Tests** | `@playwright/test` | Complete user journeys against real Vite client + Express server + Memory MongoDB: 15s/10-word test -> Result -> Replay -> Settings persist -> Register/Login -> Result saved -> Account history & CSV -> Leaderboards -> Profile/Friends -> 404 |
| **Static Quality Gates** | `tsc`, `eslint`, `vite build`, `pnpm audit` | Run at end of every task/phase; zero errors, zero warnings |

---

## 8. Risks & Mitigations

| Risk | Impact | Mitigation |
|---|---|---|
| React re-render lag on every keystroke | Dropped keys / high input latency | Keep active word/letter DOM updates isolated via memoized `<Word>` components + `useRef` caret positioning; benchmark keystroke-to-paint in Phase 11 |
| Client-server scoring divergence | Valid tests rejected by anti-cheat | Share exact pure scoring functions (`@fizztype/shared`) between client and server |
| MongoDB/Redis unavailable in local/CI test runs | Flaky or blocked test suites | `mongodb-memory-server` for automated tests; Redis optional with in-memory fallback (`DEC-002`) |
| GPL-3.0 contamination from Monkeytype assets | License violation | Clean-room implementation + permissive/public-domain wordlists & quotes + Web Audio synth (`DEC-003`), tracked in `docs/ASSETS_LICENSES.md` |
| Auth token / CSRF / rate-limit flaws | Account takeover / leaderboard spam | HTTP-only `SameSite=Lax` refresh cookies, short-lived access JWTs, bcrypt cost 12, Zod strict schemas, Express rate limiting |

---

## 9. Phase Dependency Graph

```mermaid
flowchart LR
  P2[Phase 2: Security, Build, Tooling, CI] --> P3[Phase 3: Shared Contracts, DB Models, Errors]
  P3 --> P4[Phase 4: Typing Engine & Scoring]
  P4 --> P5[Phase 5: Test Page, Result View, Command Line]
  P5 --> P6[Phase 6: Settings, Themes, Layouts, Audio, Persistence]
  P3 --> P7[Phase 7: Auth, Result Saving, Config Sync]
  P6 --> P7
  P7 --> P8[Phase 8: Account, Stats, History, Tags, Presets, Account Settings]
  P7 --> P9[Phase 9: Leaderboards, XP, Streaks, Anti-Cheat]
  P8 --> P10[Phase 10: Profiles, Friends, Notifications, Quotes, API Keys]
  P9 --> P10
  P5 --> P11[Phase 11: Static Pages, Responsive, A11y, Performance]
  P10 --> P11
  P11 --> P12[Phase 12: Full Regression, Parity Audit, Docs, Deployment]
```

---

## 10. Traceability Matrix (100% Coverage)

### 10.1 Audit Findings (`AUD-001` – `AUD-033`)
| Audit ID | Task ID | Audit ID | Task ID | Audit ID | Task ID |
|---|---|---|---|---|---|
| `AUD-001` | `P4-T01`, `P4-T02` | `AUD-012` | `P2-T02`, `P6-T02` | `AUD-023` | `P2-T02`, `P2-T05` |
| `AUD-002` | `P4-T01` | `AUD-013` | `P6-T02` | `AUD-024` | `P6-T02` |
| `AUD-003` | `P4-T01` | `AUD-014` | `P5-T06` | `AUD-025` | `P2-T04`, `P3-T02` |
| `AUD-004` | `P4-T01` | `AUD-015` | `P5-T05`, `P8-T04` | `AUD-026` | `P2-T04` |
| `AUD-005` | `P4-T01` | `AUD-016` | `P5-T05` | `AUD-027` | `P2-T02`, `P11-T03` |
| `AUD-006` | `P4-T02`, `P5-T01` | `AUD-017` | `P5-T05` | `AUD-028` | `P2-T02`, `P2-T03`, `P2-T05`, `P2-T06` |
| `AUD-007` | `P4-T03`, `P5-T01` | `AUD-018` | `P10-T03`, `P11-T02` | `AUD-029` | `P6-T03`, `P11-T03` |
| `AUD-008` | `P4-T03`, `P5-T02` | `AUD-019` | `P2-T01`, `P2-T02` | `AUD-030` | `P11-T01` |
| `AUD-009` | `P4-T02` | `AUD-020` | `P5-T01`, `P11-T03` | `AUD-031` | `P2-T01`, `P2-T04` |
| `AUD-010` | `P5-T01`, `P6-T01` | `AUD-021` | `P11-T01` | `AUD-032` | `P2-T02` |
| `AUD-011` | `P5-T07`, `P11-T01` | `AUD-022` | `P11-T03` | `AUD-033` | `P5-T01`, `P11-T04` |

### 10.2 Parity Matrix Gaps (`Partial` / `Broken` / `Missing`)
| Parity Area / Feature | Task ID(s) |
|---|---|
| Test Page: Time (15/30/60/120/custom) | `P4-T02`, `P5-T02` |
| Test Page: Words (10/25/50/100/custom) | `P4-T02`, `P5-T02` |
| Test Page: Quote (length, search, favorite, submit, rate, report) | `P5-T02`, `P10-T04` |
| Test Page: Zen & Custom text | `P4-T02`, `P5-T02` |
| Test Page: Punctuation & Numbers toggles | `P4-T03`, `P5-T02` |
| Test Page: Languages | `P4-T03`, `P5-T02` |
| Test Page: Difficulty (normal, expert, master) & Funbox modifiers | `P4-T04`, `P6-T01` |
| Test Page: Word generation & infinite scroll | `P4-T03`, `P5-T01` |
| Test Page: Caret styles, smooth caret, pace caret | `P5-T03`, `P6-T01` |
| Test Page: Live WPM / Acc / Burst / Timer styles | `P5-T04` |
| Test Page: Focus mode, Blind mode, Stop/Delete on error, Confidence, Freedom, Strict space | `P4-T02`, `P5-T01`, `P6-T01` |
| Test Page: Extra/missed letters, backspace across words, Ctrl+Backspace | `P4-T01`, `P4-T02`, `P5-T01` |
| Test Page: Restart/next-test shortcuts, Caps Lock, Out-of-focus, IME/mobile | `P5-T01`, `P5-T04` |
| Test Page: Command line palette (`Esc` / `Ctrl+Shift+P`) | `P5-T06` |
| Test Page: Shareable test-settings links (`?testSettings=`) | `P5-T07` |
| Test Page: Live visual layout parity | `P5-T01`, `P12-T02` |
| Result View: Primary/secondary stats, chart, input history, replay, practice, PB marker, screenshot, tags, notices | `P4-T01`, `P5-T05`, `P7-T03`, `P8-T04`, `P9-T02` |
| Settings Page: Shell + all 8 groups (behavior, input, sound, caret, appearance, theme, hide elements, danger zone) | `P6-T01` – `P6-T06` |
| Settings: Keyboard layouts & Keymap display | `P6-T04` |
| Settings: Sound synthesis & packs | `P6-T05` |
| Settings: Tags & Presets CRUD | `P8-T04`, `P8-T05` |
| Auth: Login, Register, Google OAuth, Email Verify, Password Reset | `P7-T01`, `P7-T02` |
| Account Page: Summary, PBs, Activity Calendar, Streaks, XP, Charts, Filters/Presets, Results Table, CSV | `P8-T01` – `P8-T04` |
| Account Settings: Name, Email, Password, Linked Auth, Blocked Users, API Keys, lbOptOut, Reset/Delete | `P8-T05`, `P10-T05` |
| Community: Leaderboards (all-time, daily, weekly XP, friends, filters, rank) | `P9-T01`, `P9-T03` |
| Community: Public Profile, Badges, Friends, Blocking, Reporting, Notifications Inbox | `P10-T01`, `P10-T02`, `P10-T03` |
| Static Pages: About, Legal accuracy, Footer, 404 & Error states, Branding/Favicon | `P11-T01`, `P11-T02` |
| Responsiveness, Accessibility, Performance | `P11-T03`, `P11-T04` |
| Server: Core Express, Env, DB, Health, Logging | `P2-T04`, `P3-T02`, `P3-T03` |
| Server: Auth & Sessions | `P7-T01` |
| Server: Result Validation, Anti-Cheat, PBs, XP, Streaks | `P7-T03`, `P9-T02` |
| Server: Leaderboards, Configs, Tags, Presets, Quotes, Friends, Inbox, ApeKeys, Rate Limits, Moderation | `P3-T04`, `P7-T04`, `P8-T04`, `P8-T05`, `P9-T01`, `P10-T02` – `P10-T06` |
