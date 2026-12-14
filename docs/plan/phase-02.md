# Phase 2: Critical Security Fixes, Build Repair, Tooling, Test Setup & CI

**Phase Goal:** Eliminate critical/high dependency vulnerabilities, repair lint/build/tsconfig issues across client and server, remove dead dependencies, establish pnpm workspace & test runners (Vitest, Supertest, Playwright), and configure GitHub Actions CI while keeping the app runnable.

---

### `P2-T01` — Clean Up Client Dependencies, Dead Config & Security Advisories
- **Goal:** Remove unused client packages (`antd`, `@reduxjs/toolkit`, `react-redux`, `axios`, `js-cookie`), remove broken SCSS preprocessor config from `vite.config.ts`, upgrade vulnerable client packages (`react-router-dom`, `vite`, `eslint`, `typescript-eslint`), and configure `/api` dev proxy.
- **Fixes:** `AUD-019`, `AUD-031` (client)
- **Depends on:** None
- **Files:**
  - Modify: `client/package.json`, `client/vite.config.ts`
- **Steps:**
  1. Switch to feature branch `feat/parity-build` (`git checkout feat/parity-build`).
  2. In `client/package.json`, remove `antd`, `@reduxjs/toolkit`, `react-redux`, `axios`, and `js-cookie` from `dependencies`, and add `"typecheck": "tsc -b --noEmit"` to `"scripts"`.
  3. Upgrade `react-router-dom` to `^7.18.5`, `vite` to `^8.3.3` (or latest `8.x` patched), `eslint` / `typescript-eslint` / `eslint-plugin-react-hooks` to patched versions.
  4. Edit `client/vite.config.ts` to remove the `css.preprocessorOptions.scss` block, preserve `server.port: 5153`, and add `server.proxy: { "/api": { target: "http://localhost:6969", changeOrigin: true } }`.
  5. Run `cd client && pnpm install` (clean up any temporary standalone lockfile once root workspace is added in `P2-T03`).
- **Contracts:** `vite.config.ts` dev server listens on `http://localhost:5153` and proxies `/api/*` requests to `http://localhost:6969`.
- **Edge cases and failure handling:** If any `vite` `8.3.3` or `react-router-dom` `7.18.5` transitive dependency still triggers `pnpm audit`, add explicit `pnpm.overrides` in root/client `package.json` for `cross-spawn >= 7.1.1` and `minimatch >= 11.0.8` and verify lockfile resolution.
- **Tests:** Run `pnpm audit` and `pnpm build` in `client/` and expect 0 critical/high advisories and clean Vite bundle output.
- **Verification commands:**
  - `cd client && pnpm exec tsc -b --noEmit`
  - `cd client && pnpm build`
  - `cd client && pnpm audit --audit-level=high`
- **Acceptance criteria:**
  - Unused packages are removed from `client/package.json`.
  - `client/vite.config.ts` has no missing `@/shared/styles/*` SCSS references and proxies `/api`.
  - `pnpm audit --audit-level=high` exits `0` in `client/`.
  - `pnpm build` succeeds in `client/`.
- **Rollback:** `git checkout -- client/package.json client/vite.config.ts && cd client && pnpm install`.

---

### `P2-T02` — Fix All Client ESLint Errors, Theme Key Mismatches, Strict TS & Typo Debt
- **Goal:** Resolve all 11 ESLint errors and 1 warning in `client/`, fix `t8008`/`t80sAfterDark`/`t9009` theme lookup bug, clean up uncleaned modal timers, enable `"strict": true` in `client/tsconfig.app.json`, and remove `seconday` typo property.
- **Fixes:** `AUD-012`, `AUD-019`, `AUD-023`, `AUD-027`, `AUD-028`, `AUD-032`
- **Depends on:** `P2-T01`
- **Files:**
  - Modify: `client/tsconfig.app.json`, `client/src/modules/typing/components/TypingChart.tsx`, `client/src/modules/typing/components/TypingScreen.tsx`, `client/src/modules/typing/hooks/use-typing-keypress.ts`, `client/src/shared/components/ui/modal/ThemeSwitchModal.tsx`, `client/src/shared/components/ui/modal/ContactModal.tsx`, `client/src/modules/typing/pages/TypingResult.tsx`, `client/src/shared/context/theme.constant.ts`, `client/src/shared/context/ThemeProvider.tsx`, `client/src/shared/context/theme.context.ts`, `client/src/shared/context/theme.types.ts`
- **Steps:**
  1. Enable `"strict": true` in `client/tsconfig.app.json` and fix any strict null/type checks surfaced across `client/src/`.
  2. In `TypingChart.tsx`, store `containerWidth` in state updated via `ResizeObserver` / mousemove handler instead of reading `containerRef.current?.clientWidth` during JSX render.
  3. In `TypingScreen.tsx`: move `charStatsRef.current = charStats` into a `useEffect`; derive initial `timeLeft` or reset via key/handler instead of calling `setTimeLeft(duration)` synchronously inside `useEffect`; trigger test completion directly from the timer callback / handler instead of calling `onReset()` inside `useEffect`; remove unused `placeAfter` assignment and extra `typedWords` dependency.
  4. In `use-typing-keypress.ts`, update `onKeyLogRef.current = onKeyLog` inside `useEffect`.
  5. In `ThemeSwitchModal.tsx`, initialize `search` and `selectedIndex` when modal opens via controlled key/wrapper or event callback instead of synchronous `setState` in `useEffect`, and keep `itemRefs` assignment purely as a ref callback without calling/reading `itemRefs.current` during render.
  6. In `ContactModal.tsx` and `TypingResult.tsx`, store clipboard `setTimeout` IDs in a ref and clear on unmount; catch clipboard promise rejections.
  7. In `theme.constant.ts`, `theme.context.ts`, and `ThemeProvider.tsx`, rename keys `t8008` -> `"8008"`, `t80sAfterDark` -> `"80sAfterDark"`, `t9009` -> `"9009"`, and remove the `seconday` typo field from `theme.types.ts`, `theme.context.ts`, `ThemeProvider.tsx`, and `theme.constant.ts`.
- **Contracts:** `ThemeContextType` exposes `{ theme, themeId, themeName, background, primary, secondary, tertiary, accent, invalid, availableThemes, themes, setTheme, setThemeId, previewTheme }` without `seconday`. Every `theme.id` equals its key in `themes`.
- **Edge cases and failure handling:** Clipboard API unavailable (`!navigator.clipboard` or rejected promise): catch silently and do not show `"Copied!"` toast.
- **Tests:** Verify `pnpm lint` exits `0` with 0 errors and 0 warnings; verify `pnpm typecheck` passes under `"strict": true`; verify selecting `8008`, `80s after dark`, and `9009` updates `--bg-color` on `document.documentElement`.
- **Verification commands:**
  - `cd client && pnpm lint`
  - `cd client && pnpm typecheck`
  - `cd client && pnpm build`
- **Acceptance criteria:**
  - `pnpm lint` exits `0` with 0 errors and 0 warnings.
  - `client/tsconfig.app.json` has `"strict": true` and `pnpm typecheck` passes.
  - Selecting `8008`, `80s after dark`, and `9009` changes active theme CSS variables.
- **Rollback:** `git revert HEAD` (or restore modified files before commit).

---

### `P2-T03` — Configure Root pnpm Workspace & Shared Package Skeleton
- **Goal:** Establish a monorepo pnpm workspace linking `shared/`, `client/`, and `server/` so contracts, schemas, and scoring logic share one typed package (`@fizztype/shared`).
- **Fixes:** `AUD-028` (workspace structure)
- **Depends on:** `P2-T02`
- **Files:**
  - Create: `pnpm-workspace.yaml`, `package.json`, `shared/package.json`, `shared/tsconfig.json`, `shared/src/index.ts`, `shared/vitest.config.ts`
  - Modify: `client/package.json`, `server/package.json`, `client/tsconfig.app.json`, `server/tsconfig.json`
- **Steps:**
  1. Create root `pnpm-workspace.yaml` listing `packages: ["shared", "client", "server"]` and `allowBuilds: { esbuild: true, bcrypt: true }` so native build scripts are explicitly permitted at workspace root.
  2. Create root `package.json` with scripts: `dev`, `build`, `lint`, `typecheck`, `test`, `test:e2e`.
  3. Create `shared/package.json` (`"name": "@fizztype/shared"`, `"type": "module"`, `"exports": { ".": "./src/index.ts", "./*": "./src/*.ts" }` or compiled `dist/` + source entrypoints), install `zod ^4.6.6` and `vitest`, and export a `SHARED_VERSION` constant + initial `ApiResponse<T>` type.
  4. Add `"@fizztype/shared": "workspace:*"` to `client/package.json` and `server/package.json` and run `pnpm install` at root.
- **Contracts:** `import { ApiResponse } from "@fizztype/shared"` resolves cleanly in both `client/` (`tsc -b`, `vite build`) and `server/` (`tsc`, `tsx`).
- **Edge cases and failure handling:** Ensure `vite` and `tsx` both resolve `@fizztype/shared` ESM exports without `.ts` extension issues in Node (`exports` pointing to built `dist/*.js` + `types` `dist/*.d.ts` via `tsup` or `tsc`, or conditional `"development"` export). Use `tsc` build in `shared/` producing `shared/dist/` with declaration maps so Node 26 and Vite 8 both consume it reliably.
- **Tests:** Add smoke unit test `shared/src/__tests__/smoke.spec.ts` checking `SHARED_VERSION` export; run `pnpm --filter @fizztype/shared test`.
- **Verification commands:**
  - `pnpm --filter @fizztype/shared build`
  - `pnpm --filter @fizztype/shared test`
  - `pnpm --filter client build`
- **Acceptance criteria:**
  - Root `pnpm install` links `@fizztype/shared` into `client` and `server`.
  - `shared` builds `.js` and `.d.ts` files cleanly.
  - `client` still builds and passes lint.
- **Rollback:** `git reset --hard HEAD~1`.

---

### `P2-T04` — Repair Server Tooling, Upgrade Vulnerable Deps & Harden Base Express App
- **Goal:** Fix `server/tsconfig.json`, upgrade `mongoose`/`zod`/`express` to patched versions, replace `console.log(req)` stub with structured Express app reading `PORT`, add `helmet`, `cors`, `health` route, `build`/`lint`/`typecheck` scripts, and `.env.example`.
- **Fixes:** `AUD-025`, `AUD-026`, `AUD-031` (server)
- **Depends on:** `P2-T03`
- **Files:**
  - Create: `server/.env.example`, `server/eslint.config.js`, `server/vitest.config.ts`, `server/src/server.ts`, `server/src/config/env.ts`, `server/src/controllers/health.controller.ts`
  - Modify: `server/package.json`, `server/tsconfig.json`, `server/src/app.ts`
- **Steps:**
  1. Update `server/package.json`: upgrade `mongoose` (`>=9.12.2`), `zod` (`>=4.6.6`), `express` (`>=5.2.1` ensuring `body-parser >=2.4.0` and `qs >=6.16.1`), add `helmet`, `cookie-parser`, `express-rate-limit`, `pino`, `pino-http` (dev/prod structured logging), and devDependencies `eslint`, `typescript-eslint`, `vitest`, `supertest`, `@types/supertest`, `@types/cookie-parser`, `mongodb-memory-server`.
  2. Add scripts to `server/package.json`: `"dev": "tsx watch src/server.ts"`, `"build": "tsc -p tsconfig.json"`, `"start": "node dist/server.js"`, `"typecheck": "tsc --noEmit"`, `"lint": "eslint src"`, `"test": "vitest run"`.
  3. Update `server/tsconfig.json`: set `"rootDir": "./src"`, `"outDir": "./dist"`, `"types": ["node"]`, `"strict": true`, `"verbatimModuleSyntax": true`, `"module": "nodenext"`.
  4. Create `server/src/config/env.ts` validating `PORT` (default `6969`), `NODE_ENV`, `CLIENT_ORIGIN` (default `http://localhost:5153`), `MONGO_URI` (optional during health-only boot in Phase 2, required once Phase 3 DB boot runs), `JWT_ACCESS_SECRET`, `JWT_REFRESH_SECRET` with Zod.
  5. Create `server/.env.example` listing all 15 env variable keys (`NODE_ENV`, `PORT`, `CLIENT_ORIGIN`, `MONGO_URI`, `REDIS_URL`, `JWT_ACCESS_SECRET`, `JWT_REFRESH_SECRET`, `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`, `GOOGLE_CALLBACK_URL`, `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASS`, `SMTP_FROM`) with safe sample placeholder values (never real secrets).
  6. Create `server/src/controllers/health.controller.ts` and refactor `server/src/app.ts` to export `createApp()` (Express app with `helmet()`, `cors({ origin: env.CLIENT_ORIGIN, credentials: true })`, `express.json({ limit: "1mb" })`, `cookieParser()`, `GET /api/v1/health`, and JSON 404/error fallback—removing `console.log(req)`). Create `server/src/server.ts` to bind `env.PORT`.
- **Contracts:** `GET /api/v1/health` returns `200 { message: "ok", data: { status: "ok", uptime: number, version: string } }`.
- **Edge cases and failure handling:** Missing/invalid `PORT` in `.env` fails fast at startup with readable Zod error message without printing env values.
- **Tests:** Write `server/src/__tests__/health.spec.ts` using `supertest(createApp())` asserting `GET /api/v1/health` returns `200` and unknown path returns `404` JSON without leaking stack traces.
- **Verification commands:**
  - `cd server && pnpm typecheck`
  - `cd server && pnpm lint`
  - `cd server && pnpm build`
  - `cd server && pnpm test`
  - `cd server && pnpm audit --audit-level=high`
- **Acceptance criteria:**
  - `server` compiles to `server/dist/`, passes `eslint`, `typecheck`, `vitest`, and `pnpm audit --audit-level=high`.
  - No `console.log(req)` exists anywhere.
  - `server/.env.example` documents all env keys.
- **Rollback:** `git reset --hard HEAD~1`.

---

### `P2-T05` — Configure Client Vitest + Testing Library & Playwright E2E Harness
- **Goal:** Set up unit/component testing (`vitest` + `@testing-library/react` + `jsdom`) and E2E testing (`@playwright/test`) with one passing smoke test each.
- **Fixes:** `AUD-023`, `AUD-028` (test setup)
- **Depends on:** `P2-T04`
- **Files:**
  - Create: `client/vitest.config.ts`, `client/src/test/setup.ts`, `client/src/__tests__/app.smoke.spec.tsx`, `client/playwright.config.ts`, `client/e2e/smoke.spec.ts`
  - Modify: `client/package.json`, `.gitignore`
  - Delete: `client/test-results/.last-run.json`
- **Steps:**
  1. Delete stale `client/test-results/.last-run.json` and add `test-results/` and `playwright-report/` to `.gitignore`.
  2. Install `vitest`, `@vitest/coverage-v8`, `@testing-library/react`, `@testing-library/jest-dom`, `@testing-library/user-event`, `jsdom`, and `@playwright/test` in `client/` devDependencies.
  2. Create `client/vitest.config.ts` with `jsdom` environment, `@/` alias, and `src/test/setup.ts` importing `@testing-library/jest-dom/vitest`.
  3. Add `"test": "vitest run"`, `"test:watch": "vitest"`, `"test:e2e": "playwright test"` to `client/package.json`.
  4. Write `client/src/__tests__/app.smoke.spec.tsx` mounting `<App />` inside providers and asserting FizzType header and initial words render.
  5. Configure `client/playwright.config.ts` with `webServer` starting `pnpm dev` (`:5153`) and `server` (`:6969`), and write `client/e2e/smoke.spec.ts` loading `/` and checking title `"FizzType"` and `/api/v1/health`.
- **Contracts:** `pnpm test` runs Vitest; `pnpm test:e2e` runs Playwright against live client + server.
- **Edge cases and failure handling:** In headless environments without pre-installed Playwright Chromium, document `pnpm exec playwright install chromium` in setup and run E2E check.
- **Tests:** Smoke unit test (`app.smoke.spec.tsx`) and smoke E2E test (`e2e/smoke.spec.ts`) both pass.
- **Verification commands:**
  - `cd client && pnpm test`
  - `cd client && pnpm test:e2e`
- **Acceptance criteria:**
  - Client unit test suite passes via `pnpm test`.
  - Playwright E2E smoke test passes against live client and server.
- **Rollback:** `git reset --hard HEAD~1`.

---

### `P2-T06` — Add GitHub Actions CI Workflow & Fix `vercel.json` Routing
- **Goal:** Create `.github/workflows/ci.yml` running build, typecheck, lint, unit/integration tests, and audit on PR/push, and verify `vercel.json` aligns with `/api/v1` server routing.
- **Fixes:** `AUD-028` (CI), `vercel.json` alignment
- **Depends on:** `P2-T05`
- **Files:**
  - Create: `.github/workflows/ci.yml`
  - Modify: `vercel.json`
- **Steps:**
  1. Create `.github/workflows/ci.yml` using `pnpm/action-setup` + `actions/setup-node` (Node 24/26) running `pnpm install --frozen-lockfile`, `pnpm --filter @fizztype/shared build`, `pnpm -r typecheck`, `pnpm -r lint`, `pnpm -r test`, `pnpm --filter client build`, `pnpm --filter server build`, and Playwright E2E.
  2. Inspect `vercel.json` and ensure `/api/(.*)` rewrite points to `server` service and SPA fallback `(.*)` serves `client` `index.html`.
- **Contracts:** CI workflow validates `shared`, `client`, and `server` on every push/PR.
- **Edge cases and failure handling:** Use `pnpm-lock.yaml` at workspace root (`pnpm install` creates root lockfile) and remove stale per-package lockfiles (`client/pnpm-lock.yaml`, `server/pnpm-lock.yaml`) if pnpm workspace uses root lockfile.
- **Tests:** Run the full workspace CI command sequence locally (`pnpm --filter @fizztype/shared build && pnpm -r typecheck && pnpm -r lint && pnpm -r test && pnpm -r build`).
- **Verification commands:**
  - `pnpm --filter @fizztype/shared build && pnpm -r typecheck && pnpm -r lint && pnpm -r test && pnpm -r build`
- **Acceptance criteria:**
  - `.github/workflows/ci.yml` exists and is valid YAML.
  - Full workspace build, lint, typecheck, and tests pass locally with 0 errors.
- **Rollback:** `git reset --hard HEAD~1`.
