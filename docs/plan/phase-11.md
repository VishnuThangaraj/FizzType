# Phase 11: Static Pages, Responsiveness, Accessibility & Performance

**Phase Goal:** Build `/about`, clean up FizzType branding/favicon/legal copy, enforce responsive mobile/tablet/desktop layouts, complete WCAG AA accessibility (keyboard navigation, ARIA roles, dialog focus traps, contrast), and optimize bundle size & typing keystroke-to-paint latency.

---

### `P11-T01` — Build `/about` Page, Fix FizzType Branding, Favicon & Legal Disclosures
- **Goal:** Implement `/api/v1/public/stats` & `/api/v1/public/speedHistogram` backend endpoints, build `/about` page (FizzType description, live global tests/time stats, global speed histogram chart, credits), replace template purple lightning `favicon.svg` with FizzType `BrandIcon` SVG, remove unused template `icons.svg`, fix social handle mismatch, and align `PrivacyPolicy.tsx` with actual storage/telemetry.
- **Fixes:** `AUD-011` (`/about`), `AUD-021`, `AUD-030`, Parity rows (About page, Legal accuracy, Branding/Favicon)
- **Depends on:** `P7-T03`, `P9-T01`
- **Files:**
  - Create: `server/src/controllers/public.controller.ts`, `server/src/routes/public.routes.ts`, `server/src/__tests__/public.integration.spec.ts`, `client/src/modules/about/pages/AboutPage.tsx`, `client/src/modules/about/__tests__/AboutPage.spec.tsx`
  - Modify: `server/src/routes/index.ts`, `client/src/App.tsx`, `client/public/favicon.svg`, `client/src/shared/components/ui/modal/ContactModal.tsx`, `client/src/modules/legal/pages/PrivacyPolicy.tsx`
  - Delete: `client/public/icons.svg`
- **Steps:**
  1. Implement `GET /api/v1/public/stats` and `GET /api/v1/public/speedHistogram` reading `PublicStat` (cached 60s).
  2. Build `AboutPage.tsx` with FizzType overview, 3 global stat counters, global speed histogram SVG chart, and open-source links; wire `/about` in `App.tsx`.
  3. Replace `client/public/favicon.svg` with FizzType's geometric `BrandIcon` mark (`#E2B714` on `#323437`) and delete unused `client/public/icons.svg`.
  4. Align Twitter/X handle in `ContactModal.tsx` with `footer.links.ts` (`https://x.com/im_vishnu_t`), and update `PrivacyPolicy.tsx` to remove inaccurate Google Analytics / Sentry claims (reflecting actual cookies, localStorage, MongoDB, and optional OAuth).
- **Contracts:** `/about` displays live global stats from `/api/v1/public/stats` and degrades gracefully if server is offline.
- **Edge cases and failure handling:** Empty `speedHistogram` on fresh DB renders empty chart state without errors.
- **Tests:** `public.integration.spec.ts` tests `/public/stats` and `/public/speedHistogram`; `AboutPage.spec.tsx` verifies stats & histogram render.
- **Verification commands:**
  - `cd server && pnpm test && cd ../client && pnpm test && pnpm build`
- **Acceptance criteria:**
  - Zero Monkeytype or template branding/assets remain anywhere.
  - `/about` works and legal copy accurately describes FizzType.
- **Rollback:** `git reset --hard HEAD~1`.

---

### `P11-T02` — Enhance Navbar Active States, Footer & Mobile Test Config Layout
- **Goal:** Enable active route highlighting in `Navbar.tsx`, add mobile responsive hamburger/drawer + Monkeytype-style `MobileTestConfigModal` on small viewports, and ensure `Footer.tsx` stacks cleanly on mobile screens.
- **Fixes:** `AUD-018` (active route highlight), Parity rows (Navbar/Footer/Responsive mobile layout)
- **Depends on:** `P11-T01`
- **Files:**
  - Create: `client/src/modules/typing/components/modals/MobileTestConfigModal.tsx`
  - Modify: `client/src/shared/components/layout/navbar/Navbar.tsx`, `client/src/shared/components/layout/footer/Footer.tsx`, `client/src/modules/typing/pages/Typing.tsx`, `client/src/App.tsx`
- **Steps:**
  1. Update `Navbar.tsx` to pass `location.pathname === item.navigation` to `getItemColor` and support compact mobile layout (`< 640px`).
  2. Build `MobileTestConfigModal.tsx` triggered by a single `"Test config"` pill on `< md` viewports where the horizontal `TestConfigBar` would wrap awkwardly.
  3. Make `Footer.tsx` responsive (`flex-wrap` with readable spacing on mobile).
- **Contracts:** Viewports `375px`, `768px`, and `1440px` show zero horizontal overflow (`scrollWidth <= innerWidth`).
- **Edge cases and failure handling:** Resizing between mobile and desktop preserves active test state without losing typed words.
- **Tests:** Component/Playwright viewport tests at `375x812` and `1280x800` checking `document.documentElement.scrollWidth <= window.innerWidth` on `/`, `/settings`, `/leaderboards`, `/account`, `/about`.
- **Verification commands:**
  - `cd client && pnpm test && pnpm lint`
- **Acceptance criteria:**
  - Zero horizontal overflow on mobile, tablet, and desktop across all pages.
- **Rollback:** `git reset --hard HEAD~1`.

---

### `P11-T03` — Full Accessibility (WCAG AA) Audit & Remediation
- **Goal:** Add semantic `<button>`/`<a>` elements, `aria-label`s, `role="dialog"`, `aria-modal="true"`, focus trapping, keyboard navigation, `prefers-reduced-motion` support, and screen-reader status announcements across all pages and modals.
- **Fixes:** `AUD-020`, `AUD-022`, `AUD-027`, `AUD-029`
- **Depends on:** `P11-T02`
- **Files:**
  - Create: `client/src/shared/components/ui/modal/ModalShell.tsx`, `client/src/shared/hooks/use-focus-trap.ts`
  - Modify: `client/src/shared/components/ui/Logo/Logo.tsx`, `client/src/modules/typing/components/FocusOverlay.tsx`, `TestReset.tsx`, `Navbar.tsx`, `Footer.tsx`, `ContactModal.tsx`, `SupportModal.tsx`, `ChangeLogsModal.tsx`, `ThemeSwitchModal.tsx`, `CommandLineModal.tsx`, `client/src/index.css`
- **Steps:**
  1. Create reusable `ModalShell.tsx` providing `role="dialog"`, `aria-modal="true"`, `aria-labelledby`, `Escape` close, backdrop click close, and `useFocusTrap` restoring focus to trigger element on close.
  2. Refactor all modals to use `ModalShell`.
  3. Convert clickable `<div>` elements (`Logo`, `FocusOverlay`, `LanguageSelector`, `ThemeSwitchModal` rows) to native `<button>` / `<a>` elements and add `aria-label` to all icon-only buttons (`Navbar`, `TestReset`, `TypingResult` toolbar).
  4. Add `@media (prefers-reduced-motion: reduce)` CSS rules disabling smooth caret/scroll animations when requested.
- **Contracts:** Every interactive control is reachable via `Tab` and activatable via `Enter`/`Space`; every modal traps focus and returns it on `Escape`.
- **Edge cases and failure handling:** Clicking `FocusOverlay` button focuses `WordsInput` textarea without trapping keyboard users away from Navbar when test hasn't started.
- **Tests:** Automated accessibility tests (`axe-core` / `@testing-library` role/label assertions) on Test Page, Result View, Settings, Login, Leaderboards, and Modals.
- **Verification commands:**
  - `cd client && pnpm test && pnpm lint`
- **Acceptance criteria:**
  - Zero clickable `<div>` anti-patterns or unlabeled icon buttons remain.
  - All modals use `ModalShell` with `role="dialog"` and focus restoration.
- **Rollback:** `git reset --hard HEAD~1`.

---

### `P11-T04` — Performance Optimization & Bundle Audit
- **Goal:** Route-level code splitting (`React.lazy` for all non-home pages), chunk splitting in `vite.config.ts`, font/wordlist prefetch optimization, and Playwright keystroke latency benchmark verifying zero dropped keystrokes and single-word DOM mutation per keypress.
- **Fixes:** `AUD-033`, Performance bar (Section 7)
- **Depends on:** `P11-T03`
- **Files:**
  - Modify: `client/src/App.tsx`, `client/vite.config.ts`, `client/src/modules/typing/components/TypingScreen.tsx`
  - Create: `client/e2e/perf-typing.spec.ts`
- **Steps:**
  1. Lazy-load `SettingsPage`, `AccountPage`, `AccountSettingsPage`, `LeaderboardPage`, `ProfilePage`, `FriendsPage`, `AboutPage`, `LoginPage`, and legal pages in `App.tsx` with clean loading fallback.
  2. Configure `build.rollupOptions.output.manualChunks` in `vite.config.ts` separating `react-vendor` and `icons`.
  3. Write `client/e2e/perf-typing.spec.ts` typing a rapid 200-character burst (10ms spacing) in Chromium and asserting 0 dropped characters, `TypingResult` accuracy/WPM match, and main initial JS gzipped chunk `< 150 kB`.
- **Contracts:** Production build initial JS chunk gzipped stays `< 150 kB`; 200-keystroke rapid burst drops 0 characters.
- **Edge cases and failure handling:** Lazy route chunk failure (e.g., offline after deploy) caught by a React `ErrorBoundary` offering a `"Reload page"` button.
- **Tests:** `perf-typing.spec.ts` passes with 0 dropped keystrokes; `vite build` reports split chunks within budget.
- **Verification commands:**
  - `cd client && pnpm build && pnpm test:e2e`
- **Acceptance criteria:**
  - Initial home bundle is lean; rapid typing drops zero keystrokes.
- **Rollback:** `git reset --hard HEAD~1`.
