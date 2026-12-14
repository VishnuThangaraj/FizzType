# Architectural & Product Decisions (`docs/DECISIONS.md`)

Recorded per Rule 11 and approved Phase 0 defaults (`docs/QUESTIONS.md`).

| ID | Decision | Chosen Option | Rationale |
|---|---|---|---|
| `DEC-001` | Auth & Email Transport | Self-hosted JWT access token (15m) + HTTP-only `SameSite=Lax` refresh cookie (30d) + Google OAuth 2.0 authorization code flow + Nodemailer SMTP (console/JSON transport in dev when `SMTP_HOST` unset) | Matches installed `bcrypt` + `jsonwebtoken` stack without external paid auth SaaS; zero vendor lock-in. |
| `DEC-002` | Database & Cache | MongoDB via Mongoose (`MONGO_URI` required in runtime, `mongodb-memory-server` in tests); optional Redis (`REDIS_URL`) with deterministic in-memory/MongoDB fallback | Works seamlessly in local/CI environments without requiring Redis daemon while supporting Redis sorted sets for production daily/weekly leaderboards & rate limits. |
| `DEC-003` | Third-Party Assets & Licensing | Clean-room / permissively licensed assets: frequency-ranked word lists (MIT/CC0/public domain), public-domain quotes, Web Audio API synthesized sound effects, and documented theme palettes (`docs/ASSETS_LICENSES.md`) | Avoids copying GPL-3.0 code or assets from Monkeytype into FizzType's AGPL-3.0 codebase. |
| `DEC-004` | Unused Client Dependencies | Remove `antd`, `@reduxjs/toolkit`, `react-redux`, `axios`, `js-cookie`, dead `client/src/app/store.ts`, and broken SCSS preprocessor config from `client/vite.config.ts` | Reduces bundle/audit surface; app uses React 19 Context/hooks + typed `fetch` wrapper + Tailwind CSS v4. |
| `DEC-005` | Dev Ports & API Proxy | Client dev server on `5153` (`vite.config.ts`), server on `process.env.PORT \|\| 6969`, Vite `/api` proxy -> `http://localhost:6969`, all server API routes mounted under `/api/v1` (with `vercel.json` rewrite `/api/(.*)` -> `server`) | Preserves user's `5153` change and existing `PORT` in `server/.env` while fixing `vercel.json` routing mismatch. |
| `DEC-006` | Shared Contracts Location | Root `pnpm-workspace.yaml` linking `shared/`, `client/`, `server/` as `@fizztype/shared` | Single source of truth for Zod schemas, TypeScript types, scoring math, and API contracts without duplicating types across client and server. |
| `DEC-007` | Excluded Scope | Omit advertisements, Stripe/payments, Patreon integration, merchandise store, and Discord bot | Explicitly excluded per Phase 0 Section 4.4.3. |
| `DEC-008` | Session & Branch Workflow | Work on dedicated feature branch `feat/parity-build`, one small commit per task (`P<n>-T<m>: <summary>`), update `docs/PROGRESS.md` after every phase | Enforces Rule 10 and session continuity. |
| `DEC-009` | Live Browser Reference | Reference behavior verified against `github.com/monkeytypegame/monkeytype` source; live FizzType visual/E2E verification performed via Playwright & Chrome DevTools once available | Chrome remote debugging was unavailable in Phase 0 (`DevToolsActivePort` missing). |
