# Open Decisions & Questions (`docs/QUESTIONS.md`)

Per Rule 11 and Phase 0 Section 4.4.3 (leaving out ads, payments, Patreon, merchandise, and the Discord bot by default), please confirm or override the proposed defaults below before Phase 1 planning begins.

---

### 1. Authentication & Email Delivery
- **Context:** `server/package.json` includes `bcrypt` and `jsonwebtoken` (no Firebase/Auth0). Monkeytype parity requires email/password registration, login, Google sign-in, email verification, and password reset.
- **Question:** Are you good with **self-hosted JWT access + HTTP-only refresh cookie + Google OAuth 2.0 (server-side OAuth code flow)**, plus **Nodemailer SMTP** in production (and a local/console mail preview in development)?
- **Proposed Default:** Yes — JWT + HTTP-only refresh token + Google OAuth 2.0 + Nodemailer SMTP with dev console fallback.

### 2. MongoDB & Redis Availability
- **Context:** `server/package.json` uses `mongoose` (MongoDB). Leaderboards (especially daily & weekly XP) and rate limiting benefit from Redis in production, while local/CI environments may not have a Redis server running.
- **Question:** Do you have a MongoDB URI (local or Atlas) you plan to use for dev, and should the server support an **in-memory / MongoDB fallback when `REDIS_URL` is omitted**?
- **Proposed Default:** Require `MONGO_URI` (using `mongodb-memory-server` in automated tests), and make Redis optional via `REDIS_URL` with an in-memory/MongoDB fallback for dev/single-instance runs.

### 3. Third-Party Assets & Licensing (Word Lists, Quotes, Sounds, Themes)
- **Context:** FizzType's `LICENSE` is **AGPL-3.0**, whereas Monkeytype's repository is **GPL-3.0**. Section 2 states: *"Do not copy its code, word lists, quotes, sounds or themes into FizzType unless I approve meeting the GPL-3.0 terms. Record the source and licence of every third-party asset."*
- **Question:** Should we build **clean-room / permissively licensed assets** (public-domain/frequency word lists, public-domain quotes from classic literature/speeches, Web Audio API synthesized mechanical/error sounds requiring zero audio files, and verified theme palettes), OR do you approve using GPL-3.0 assets from Monkeytype (with full GPL-3.0 attribution/compliance)?
- **Proposed Default:** Clean-room / permissively licensed word lists, public-domain quotes, Web Audio API synthesized sound effects (100% original code, zero third-party audio files), and documented theme palettes (`docs/ASSETS_LICENSES.md`).

### 4. Unused Client Dependencies (`antd`, Redux Toolkit, `axios`, `js-cookie`)
- **Context:** `client/package.json` currently installs `antd ^6.6.5`, `@reduxjs/toolkit`, `react-redux`, `axios`, and `js-cookie`, none of which are imported anywhere (`client/src/app/store.ts` is empty). `client/vite.config.ts` also references non-existent SCSS files.
- **Question:** Should we remove these unused dependencies (and dead SCSS preprocessor config) in Phase 2, keeping React Context / TanStack Query / native `fetch` + Tailwind v4, or do you specifically want Redux Toolkit or Ant Design retained?
- **Proposed Default:** Remove unused `antd`, `@reduxjs/toolkit`, `react-redux`, `axios`, `js-cookie`, and dead SCSS config; use modular React state/contexts + typed `fetch` (or TanStack Query) + Tailwind CSS v4.

### 5. Uncommitted Change in `client/vite.config.ts` & Ports
- **Context:** `client/vite.config.ts:12` has an uncommitted working-tree edit changing the dev server port from `5154` to `5153`. `server/src/app.ts` hardcodes `6969`, while `server/.env` defines `PORT`.
- **Question:** Should `5153` remain the standard client dev port (with `/api` Vite proxy forwarding to `server` on `PORT`, e.g. `6969`)?
- **Proposed Default:** Keep client dev port `5153` with `/api` proxy to `http://localhost:6969` (configurable via `PORT`).

### 6. Live Browser Visual Reference (`https://monkeytype.com`)
- **Context:** During Phase 0, `chrome_devtools` could not connect because Chrome remote debugging was not active (`DevToolsActivePort` ENOENT). All reference behavior in `PARITY_MATRIX.md` was verified from `github.com/monkeytypegame/monkeytype` (`frontend/`, `backend/`, `packages/`).
- **Question:** Do you want to enable Chrome remote debugging (`chrome://inspect/#remote-debugging`) or provide reference screenshots for live visual parity checks, or should we proceed to Phase 1 using the verified repository reference and then verify live visuals during Phase 2+ browser walkthroughs?
- **Proposed Default:** Proceed to Phase 1 planning now, and run live browser walkthroughs against FizzType (and Monkeytype if Chrome remote debugging is enabled) during execution phases.
