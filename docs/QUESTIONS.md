# Open Decisions & Questions (`docs/QUESTIONS.md`)

Per Rule 11 and Phase 0 Section 4.4.3 (leaving out ads, payments, Patreon, merchandise, and the Discord bot by default), please confirm or override the proposed defaults below before Phase 1 planning begins.

---

### 1. Authentication & Email Delivery
- **Context:** `server/package.json` includes `bcrypt` and `jsonwebtoken`, and `server/.env` already defines `JWT_ACCESS_SECRET`, `JWT_REFRESH_SECRET`, `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`, `GOOGLE_CALLBACK_URL`, and `SMTP_*` keys. Monkeytype parity requires email/password registration, login, Google sign-in, email verification, and password reset.
- **Question:** Are you good with **self-hosted JWT access + HTTP-only refresh cookie + Google OAuth 2.0 (server-side OAuth code flow)**, plus **Nodemailer SMTP** in production (with a local/console mail fallback in dev when `SMTP_HOST` is omitted)?
- **Proposed Default:** Yes — JWT + HTTP-only refresh token + Google OAuth 2.0 + Nodemailer SMTP with dev console fallback.

### 2. MongoDB & Redis Availability
- **Context:** `server/package.json` uses `mongoose` (MongoDB), and `server/.env` includes `MONGO_URI` and `REDIS_URL`. Leaderboards (especially daily & weekly XP) and rate limiting benefit from Redis in production, while local/CI environments may not have a Redis daemon running.
- **Question:** Should the server require `MONGO_URI` in runtime (using `mongodb-memory-server` in automated tests) and support an **in-memory / MongoDB fallback when `REDIS_URL` is omitted or unreachable**?
- **Proposed Default:** Require `MONGO_URI` (using `mongodb-memory-server` in tests), and make Redis optional via `REDIS_URL` with an in-memory/MongoDB fallback for dev/single-instance runs.

### 3. Third-Party Assets & Licensing (Word Lists, Quotes, Sounds, Themes)
- **Context:** FizzType's `LICENSE` is **AGPL-3.0**, whereas Monkeytype's repository is **GPL-3.0**. Section 2 states: *"Do not copy its code, word lists, quotes, sounds or themes into FizzType unless I approve meeting the GPL-3.0 terms. Record the source and licence of every third-party asset."*
- **Question:** Should we build **clean-room / permissively licensed assets** (frequency word lists, public-domain quotes, Web Audio API synthesized mechanical/error sounds requiring zero audio files, and documented theme palettes), OR do you approve using GPL-3.0 assets from Monkeytype (with full GPL-3.0 compliance)?
- **Proposed Default:** Clean-room / permissively licensed word lists, public-domain quotes, Web Audio API synthesized sound effects (100% original code, zero third-party audio files), and documented theme palettes (`docs/ASSETS_LICENSES.md`).

### 4. Unused Client Dependencies (`antd`, Redux Toolkit, `axios`, `js-cookie`)
- **Context:** `client/package.json` currently installs `antd ^6.6.5`, `@reduxjs/toolkit`, `react-redux`, `axios`, and `js-cookie`, none of which are imported anywhere. `client/vite.config.ts` also references non-existent SCSS files (`@/shared/styles/colors`, `@/shared/styles/variables`).
- **Question:** Should we remove these unused dependencies (and dead SCSS preprocessor config) in Phase 2, keeping React Context + typed `fetch` + Tailwind CSS v4, or do you specifically want Redux Toolkit or Ant Design retained?
- **Proposed Default:** Remove unused `antd`, `@reduxjs/toolkit`, `react-redux`, `axios`, `js-cookie`, and dead SCSS config; use modular React state/contexts + typed `fetch` + Tailwind CSS v4.

### 5. Dev Ports & API Prefix
- **Context:** `client/vite.config.ts:12` sets dev port `5153`, `server/src/app.ts` hardcodes `6969`, `server/.env` defines `PORT` and `CLIENT_ORIGIN`, and `vercel.json` rewrites `/api/(.*)` -> `server`.
- **Question:** Should `5153` remain the standard client dev port, with Vite `/api` proxy forwarding to `server` on `PORT` (default `6969`) and all server API routes mounted under `/api/v1`?
- **Proposed Default:** Keep client dev port `5153`, server on `process.env.PORT || 6969`, Vite `/api` proxy -> `http://localhost:6969`, and server routes under `/api/v1`.

### 6. Live Browser Visual Reference (`https://monkeytype.com`)
- **Context:** During Phase 0, Chrome DevTools MCP could not connect (`DevToolsActivePort` ENOENT). Core behaviors, formulas, schemas, and backend flows were verified via `github.com/monkeytypegame/monkeytype`, while live visual nuances and uninspected sub-pages remain marked **Unverified** in `docs/PARITY_MATRIX.md`.
- **Question:** Do you want to enable Chrome remote debugging (`chrome://inspect/#remote-debugging`) or provide reference screenshots before Phase 1, or proceed with the Phase 1 plan now and run live browser walkthroughs during execution phases?
- **Proposed Default:** Proceed to Phase 1 planning now (keeping live-browser-only items flagged `Unverified` until inspected), and run live browser walkthroughs during Phase 2+ execution.
