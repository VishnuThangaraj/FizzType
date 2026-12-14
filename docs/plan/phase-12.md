# Phase 12: Full Regression, Parity Review, Deployment & Documentation

**Phase Goal:** Execute a full end-to-end Playwright suite across every user flow, audit every row of `docs/PARITY_MATRIX.md` & `docs/AUDIT.md` (closing all items), finalize `README.md`, `docs/ASSETS_LICENSES.md`, and `vercel.json` deployment verification, and perform a clean production build & manual browser walkthrough.

---

### `P12-T01` — Build Comprehensive End-to-End Playwright Suite
- **Goal:** Write full-stack E2E tests covering guest typing -> result -> replay/practice, settings persistence, auth register/login -> saved result -> account charts & CSV export, tags & presets, leaderboards, public profile, friend request & inbox, quote submit/rate, and 404.
- **Fixes:** Full E2E verification (Section 6 step 4)
- **Depends on:** `P11-T04`
- **Files:**
  - Create: `client/e2e/typing-modes.spec.ts`, `client/e2e/settings-themes.spec.ts`, `client/e2e/auth-account.spec.ts`, `client/e2e/community.spec.ts`
  - Modify: `server/src/scripts/seed.ts` (test harness helper if needed)
- **Steps:**
  1. Configure Playwright test runner to boot a dedicated `mongodb-memory-server` + Express server + Vite preview/dev build so E2E tests run hermetically with zero external DB requirement.
  2. Implement `typing-modes.spec.ts` (time 15s, words 10, quote, zen, custom text + `?testSettings=` + command line).
  3. Implement `settings-themes.spec.ts` (change theme, custom theme, sound settings, import/export, reload persistence).
  4. Implement `auth-account.spec.ts` (register -> complete words 10 test -> verify PB -> view `/account` table & CSV -> `/account-settings` name/password/ApeKey).
  5. Implement `community.spec.ts` (two users: friend request -> accept -> inbox notification -> public profile -> leaderboards -> 404).
- **Contracts:** All E2E specs pass deterministically against real built client + server.
- **Edge cases and failure handling:** Tests clean up artifacts and run with retries=0 locally to expose any flakiness.
- **Tests:** All 4 Playwright spec files pass 100%.
- **Verification commands:**
  - `cd client && pnpm test:e2e`
- **Acceptance criteria:**
  - Zero skipped or flaked E2E tests.
- **Rollback:** `git reset --hard HEAD~1`.

---

### `P12-T02` — Parity & Audit Closure Walkthrough
- **Goal:** Re-verify every item in `docs/AUDIT.md` (`AUD-001`–`AUD-033`) and `docs/PARITY_MATRIX.md` in a real browser walkthrough, update all statuses (`Done`, `Verified`), and confirm zero Monkeytype branding or unclosed critical/high findings remain.
- **Fixes:** Final parity verification
- **Depends on:** `P12-T01`
- **Files:**
  - Modify: `docs/AUDIT.md`, `docs/PARITY_MATRIX.md`, `docs/PROGRESS.md`
- **Steps:**
  1. Grep codebase for `"monkeytype"` (case-insensitive) to verify zero leftover reference branding outside `docs/`.
  2. Walk through every route and feature in headless/headed browser, capturing checks for `PARITY_MATRIX.md`.
  3. Update `docs/AUDIT.md` and `docs/PARITY_MATRIX.md` with exact verification evidence.
- **Contracts:** `grep -ri "monkeytype" client/ server/ shared/` returns 0 matches.
- **Edge cases and failure handling:** Any visual or functional discrepancy discovered during walkthrough is fixed with a dedicated commit and re-tested before proceeding.
- **Tests:** Re-run full workspace checks after any fix.
- **Verification commands:**
  - `grep -ri "monkeytype" client/src server/src shared/src || echo "CLEAN"`
  - `pnpm --filter @fizztype/shared build && pnpm -r typecheck && pnpm -r lint && pnpm -r test`
- **Acceptance criteria:**
  - All `AUD-001`–`AUD-033` closed.
  - All `PARITY_MATRIX.md` rows marked `Done` and `Verified` (except explicitly out-of-scope `DEC-007` items).
- **Rollback:** `git reset --hard HEAD~1`.

---

### `P12-T03` — Production Build, `README.md`, `ASSETS_LICENSES.md` & Deployment Verification
- **Goal:** Replace template `README.md` with complete setup/dev/test/env/deploy instructions for new developers, finalize `docs/ASSETS_LICENSES.md`, verify `vercel.json` + production server/client build, and run a final clean-room smoke boot (`server/dist/server.js` + `vite preview`).
- **Fixes:** `AUD-021` (`README.md`), Section 7 (`"A new developer can run the project from the README."`)
- **Depends on:** `P12-T02`
- **Files:**
  - Modify: `README.md`, `docs/ASSETS_LICENSES.md`, `vercel.json`, `docs/PROGRESS.md`
- **Steps:**
  1. Rewrite `README.md` documenting prerequisites (Node 26, pnpm 12, MongoDB, optional Redis), workspace install, `.env` setup from `.env.example`, `pnpm dev`, `pnpm seed`, `pnpm test`, `pnpm test:e2e`, `pnpm build`, and Vercel/Docker deployment notes.
  2. Verify every word list, quote corpus, font, icon, and theme palette in `docs/ASSETS_LICENSES.md` has explicit source + license (zero unattributed or GPL-3.0-incompatible assets).
  3. Build `shared`, `client`, and `server` for production and verify `node server/dist/server.js` + `client` `vite preview` serve `/api/v1/health` and SPA routes cleanly.
  4. Run `pnpm audit --audit-level=high` across the entire workspace.
- **Contracts:** Following `README.md` step-by-step on a clean shell starts both client and server and passes all test suites.
- **Edge cases and failure handling:** Missing optional env vars (`REDIS_URL`, `SMTP_HOST`, `GOOGLE_CLIENT_ID`) log clear startup warnings and degrade gracefully without crashing.
- **Tests:** Full CI matrix (`typecheck`, `lint`, `test`, `build`, `test:e2e`, `audit`) passes 100% after final doc/config edits.
- **Verification commands:**
  - `pnpm --filter @fizztype/shared build && pnpm -r typecheck && pnpm -r lint && pnpm -r test && pnpm -r build`
  - `cd client && pnpm test:e2e`
  - `pnpm audit --audit-level=high`
- **Acceptance criteria:**
  - `README.md` is accurate and complete.
  - All production builds, unit/integration/E2E tests, lint, typecheck, and security audits pass.
- **Rollback:** `git reset --hard HEAD~1`.
