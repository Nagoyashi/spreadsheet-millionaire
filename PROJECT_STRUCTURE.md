# SpreadsheetMillionaire — Project Structure

> Keep this file updated whenever files are added, moved, or deleted.
> Claude reads this first to resolve import paths and file locations.

---

## Repository Root

```
money-calculators/
├── .gitignore
├── .github/
│   └── workflows/
│       ├── ci.yml              # CI on PRs/pushes to develop+main: frontend (lint/test/build) + backend (compile/pytest w/ Postgres service/rule-1)
│       └── release.yml         # Tag-triggered GitHub Release publisher (docs/releases/vX.Y.Z.md → Release; closes the milestone)
├── README.md                   # Quickstart, local dev, env vars
├── STATUS.md                   # Technical reference — stack, providers, architecture, data model, API docs
├── PROJECT_STRUCTURE.md        # This file — canonical tree, route map, conventions
├── DECISIONS.md                # The *why* behind every architectural choice
├── CLAUDE.md                   # Hard rules + working style for AI assistants
├── docs/
│   ├── DEPLOYMENT.md           # Staging deploy runbook — Render + Vercel, env tables, smoke test
│   └── tasks/                  # Phase task prompts (phase-1, phase-2, phase-3, …)
├── backend/
└── frontend/
```

---

## Backend

```
backend/
├── .env                        # Secret key + Neon/Upstash/Resend config — never committed
├── .env.example                # Committed template: every var config.py reads, required vs optional, placeholder values
├── requirements.txt            # flask, flask-cors, flask-session, flask-limiter, flask-talisman, bcrypt, marshmallow, python-dotenv, psycopg, redis, resend, gunicorn
├── requirements-dev.txt        # Test deps (pytest) — pulls in requirements.txt; never installed in prod
├── pytest.ini                  # pytest config — testpaths=tests; run as `cd backend && pytest`
├── app.py                      # Flask app factory — structured logging + Sentry init (DSN-gated), ProxyFix, db teardown, limiter + Talisman, startup warnings, per-request logging hooks
├── config.py                   # All config read from .env — exits if SECRET_KEY/DATABASE_URL invalid (and REDIS_URL in prod)
├── logging_config.py           # Structured request logging (stdlib) — configure_logging() (JSON in prod / plain in dev) + install_request_logging() (request id, timing, status→level, X-Request-ID header, skips /api/health). DECISIONS.md § "Structured request logging"
├── calc_types.py               # Single source of truth for VALID_CALC_TYPES (imported by schema + db_init)
├── net_worth_types.py          # Single source of truth for Net Worth enum sets (ASSET_TYPES/LIABILITY_TYPES/ASSET_CLASSES/PROPERTY_TYPES) — imported by nw schema + db_init
├── income_expense_types.py     # Single source of truth for Income & Expense enums (TRANSACTION_TYPES/RECURRENCE_UNITS/TRANSACTION_SOURCES) + DEFAULT_CATEGORIES seed (categories are user-scoped ie_categories rows since v0.15.1) + CATEGORY_NAME_MAX + CATEGORY_ACTIVE_LIMIT — imported by ie schema + db_init + routes
├── user_tiers.py               # Single source of truth for account tiers (USER_TIERS = free/pro/elite, DEFAULT_TIER) — imported by admin route + db_init (users.tier CHECK)
├── publishable.py              # The toggleable surface = VALID_CALC_TYPES + TRACKER_TYPES (net-worth, income-expenses). Seeds calculator_publish (trackers default unpublished); admin publish route validates against it
├── db.py                       # Per-request psycopg connection on Flask g, closed on teardown (no in-process pool)
├── db_init.py                  # Postgres schema creation + idempotent CHECK-constraint rebuild (users [+is_admin/tier/suspended/last_login_at/session_version], saved_calculators, password_reset_tokens, nw_* Net Worth tables, ie_transactions, calculator_publish [seeded from DEFAULT_PUBLISHED_TYPES], admin_audit_log); advisory-locked so concurrent boots serialise
├── pooling_check.py            # Standalone load check (#187) — N workers of connect→SELECT 1→close (the app's exact per-request pattern) against a DATABASE_URL; warns on non-'-pooler' Neon hosts; exit 0 only on zero errors. DEPLOYMENT.md § 7
├── gunicorn.conf.py            # Auto-loaded by gunicorn (run from backend/) — on_starting hook runs db_init once in the master before workers fork, so every deploy self-migrates (DECISIONS.md § "Schema migrations run on boot")
├── __pycache__/
├── venv/                       # Python virtual environment — never committed
├── models/
│   ├── user.py                 # User model — bcrypt hashing, create/get, update_password/update_email, set_admin; admin Users screen: list_for_admin/tier_counts/set_tier/set_suspended/touch_last_login. NO delete — deletion is services/account_deletion.py (#179)
│   ├── calculator.py           # SavedCalculator model — all queries include AND user_id = %s
│   ├── calculator_publish.py   # Runtime publish-state access (global, not user-scoped) — list_all/published_types/set_published; admin portal writes it, public /app reads it
│   ├── admin_audit.py          # Append-only admin audit trail — record(admin_id, action, target_user_id, detail JSONB); written on tier/suspend changes
│   ├── net_worth.py            # Net Worth data-access — generic NetWorthTable CRUD (assets/liabilities/investments/real-estate) + SQL summary + snapshots; all queries filter user_id
│   ├── income_expense.py       # Income & Expense data-access — ie_transactions CRUD (year/month filters) + SQL monthly/yearly summary + monthly grid (get_month cells/manual_sums, replace_month delete-then-insert scoped to ACTIVE categories) + user-scoped categories (lazy default seed, create-or-restore, archive/rename via update_category, reorder_categories full-list position writes, active-per-type cap, active_category_keys write-time validity); all queries filter user_id
│   └── password_reset.py       # PasswordResetToken model — stores only the SHA-256 hash; create/find-valid-by-hash/mark-used/invalidate-all-for-user/delete-expired
├── routes/
│   ├── auth.py                 # /api/auth/* — register (+welcome email), login, logout, status, delete account, GET account/export (download-my-data JSON attachment, #180), csrf-token, forgot-password, reset-password, change-password, change-email
│   ├── calculators.py          # /api/calculators/* — CRUD for saved calculations + GET /published (public runtime publish surface)
│   ├── admin.py                # /api/admin/* — admin-only (admin_required, 404 for non-admins). Overview: GET /calculators, PATCH /calculators/:type {published} (calcs + trackers). Users: GET /users (search/tier), PATCH /users/:id {tier?,suspended?}, PATCH /users/:id/admin {is_admin} (superadmin_required). Support (#182): GET /users/:id/export (attachment) + DELETE /users/:id (via account_deletion; guards: not self / never superadmin / admins only by superadmin) — all audit-logged. Analytics: GET /analytics?range= (DB signups + GA4 proxy + PostHog funnel)
│   ├── net_worth.py            # /api/net-worth/* — CRUD for assets/liabilities/investments/real-estate + /summary + /snapshots (login_required, CSRF, rate-limited writes)
│   ├── income_expense.py       # /api/income-expense/* — transactions CRUD (year/month filters, category validated against the user's active set) + /summary + /months/<year>/<month> GET/PUT (monthly grid) + /categories GET/POST/PATCH (add-or-restore, archive/rename, cap 409s) + /categories/order PUT (login_required, CSRF, rate-limited writes)
│   └── health.py               # GET /api/health — dumb liveness probe (no DB/Redis) · GET /api/health/ready — readiness probe (SELECT 1 → 200 / 503 degraded) for external uptime monitoring; both rate-limit exempt. DECISIONS.md § "Liveness vs readiness health probes"
├── schemas/
│   ├── user_schema.py          # Shared validate_password (8+ chars, 1 letter, 1 number) + Register/Login/ResetPassword/ChangePassword/ChangeEmail schemas
│   ├── calculator_schema.py    # Imports VALID_CALC_TYPES from calc_types.py
│   ├── net_worth_schema.py     # Asset/Liability/Investment/RealEstate/Snapshot schemas — enums from net_worth_types.py
│   └── income_expense_schema.py # TransactionSchema + MonthCellSchema/MonthGridSchema (grid PUT: dedupe + cell cap) + CategorySchema/CategoryPatchSchema/CategoryOrderSchema — enums from income_expense_types.py; category strings shape-bounded here, per-user validity checked at the model layer
├── services/
│   ├── account_deletion.py     # The single account-deletion path (#179) — USER_SCOPED_TABLES registry (8 tables), delete_account() (count → delete → verify-empty → commit; CascadeIntegrityError + rollback on survivors), verify_cascade_coverage() drift guard. DECISIONS.md § "Account deletion — explicit, verified cascade"
│   ├── data_export.py          # Download-my-data (#180) — export_account() dumps account + every USER_SCOPED_TABLES row as plain JSON (secrets stripped: password_hash, token_hash); table list derived from the deletion registry
│   ├── email.py                # Resend wrapper — send_email + send_welcome_email + send_password_reset_email; disabled (no-op) without RESEND_API_KEY
│   ├── analytics.py            # Admin Analytics assembler — DB signups/funnel (always) + GA4 traffic proxy (optional) + PostHog activation funnel/top-calculators (optional, #178); per-vendor empty-state
│   └── posthog_analytics.py    # PostHog read-back (#178) — HogQL Query API via stdlib urllib, personal API key (secret, server-side); fetch()=activation_funnel + top_calculators; PostHogError on failure
├── utils/
│   └── auth_helpers.py         # get_current_user (the single session-validity check), login_required, admin_required (404 for non-admins), csrf_protect, set/clear session, generate_csrf_token
└── tests/
    ├── conftest.py             # Hermetic test env (forced before import) + app/client/get_csrf_token fixtures; db/auth_client skip without TEST_DATABASE_URL
    ├── test_health.py          # /api/health liveness smoke test + /api/health/ready readiness (DB-up 200 needs TEST_DATABASE_URL; DB-down 503 + failure-logging via monkeypatch, no DB)
    ├── test_db_smoke.py        # DB-path wiring proof (register + truncation isolation); skips without TEST_DATABASE_URL, runs in CI
    ├── test_migrations.py      # db_init contract (#184) — idempotent re-run preserves data, older schema migrates forward (dropped columns re-added w/ defaults), CHECKs rebuild from Python source, publish seeding backfills but never resets admin toggles; DB-backed
    ├── test_entitlements.py    # Entitlement boundary (#185) — suspension blocks login AFTER password check (no email leak), suspended/revoked admin loses portal mid-session (fresh DB reads), suspended normal session gets 401, tier = no enforcement yet; DB-backed
    ├── test_session_revocation.py # Password change/reset revokes other sessions; dead sessions can log in again; DB-backed
    ├── test_auth_rate_limits.py # Auth rate-limit audit (#188) — login 5/min, register 10/h, forgot-password 3/h, reset-password 5/min pinned live (own limits-ON app; failures count too); verify-resend N/A (no email-verification flow); DB-backed
    ├── test_auth.py            # End-to-end auth-flow tests (register/login/logout/forgot+reset/delete/change-pw/change-email); email mocked, DB-backed
    ├── test_idor.py            # Tenant-isolation tests for saved_calculators (Hard Rule #6) — route + model layer, two users, unauth 401
    ├── test_admin.py           # Admin gate (401/404) + publish toggle + public /published surface + Analytics (GA4/PostHog empty-state, PostHog funnel when configured, posthog_error labelling) + support tools (#182: export audit, delete + guards); DB-backed
    ├── test_posthog_analytics.py # PostHog read-back unit tests (#178) — fetch() shaping, HTTP-error → PostHogError; DB-free (urllib mocked)
    ├── test_account_deletion.py # Cascade contract (#179) + route E2E (#186) — seeds every USER_SCOPED_TABLE, full wipe + bystander isolation + erasure report + drift guard + route-uses-service spy + full DELETE /api/auth/account pass (guards→service→cascade→session teardown); DB-backed
    ├── test_data_export.py     # Export contract (#180) — every registry table present, bystander excluded, secrets stripped, values JSON-plain, route auth + attachment header; DB-backed
    ├── test_calculators.py     # Saved-calculator write bounds (#20) — MAX_CONTENT_LENGTH 413, data field cap 422, no row on reject
    ├── test_sentry.py          # Sentry backend guard — DSN gate (no init without DSN) + privacy defaults; no DB
    └── test_request_logging.py # Structured request logging (#175) — request-id header, structured fields, status→level, /api/health skip, JSON formatter; no DB
```

### Backend .env variables

The canonical env-var reference (dev vs prod values, generation, and config
nuances) lives in `README.md` § "Environment variables"; `backend/.env.example`
is the committed template (and `frontend/.env.example` for the optional
`VITE_*` vars). `backend/.env` is git-ignored — never commit it.

---

## Frontend

```
frontend/
├── index.html                  # Page template; the part between the "page head" comments is replaced per page at build time
├── package.json
├── vite.config.js              # Proxies /api/* → localhost:5000 (local dev only); `test` block sets the vitest jsdom env. `npm test` = vitest run
├── vercel.json                 # Sends app routes without their own HTML to /shell.html + security headers block (CSP, X-Frame-Options DENY, nosniff, Referrer-Policy, HSTS) on document/asset routes. The /api/* proxy is in middleware.js
├── middleware.js               # Vercel Edge Middleware — env-driven /api/* proxy. Reads BACKEND_ORIGIN at the edge, rewrites to ${BACKEND_ORIGIN}/api/*. NOT in the client bundle
├── biome.json                  # Biome lint + format config — recommended + React hooks rules; bans raw fetch outside src/api/ (Hard Rule #4). `npm run lint` / `npm run format`
├── tsconfig.json               # TypeScript, strict. allowJs without checkJs: .js/.jsx stay untyped until converted. `npm run typecheck`
├── public/                     # Served as is: favicon.svg, manifest.webmanifest (name, icons, start page of the installed app), icons/ (PNG app icons), og.png (link preview image)
├── vite-plugins/
│   ├── prerender.ts            # After the build: HTML per public page, shell.html, 404.html, sitemap.xml, robots.txt (DECISIONS.md § "Public pages are prerendered")
│   ├── serviceWorker.ts        # Builds src/pwa/sw.ts to /sw.js with the list of files to keep offline
│   └── serviceWorker.test.ts   # vitest — which files are kept
└── src/
    ├── pageMeta.ts             # Title + description of every public page; single source for tabs, search results, link previews and the sitemap
    ├── pageMeta.test.ts        # vitest — page metadata, and that vercel.json serves every route in App.jsx
    ├── prerender.tsx           # Renders one public page to HTML; build time only
    ├── pwa/                    # Installable app + offline support (DECISIONS.md § "Installable app with offline calculators")
    │   ├── sw.ts               # The service worker. Keeps one build's files, never touches /api
    │   ├── registerServiceWorker.ts # Starts it after page load, production builds only
    │   ├── AppSupport.tsx      # Mounted in App.jsx: starts the worker on the first /app visit + offline notice
    │   ├── useOnline.ts        # Connection state hook
    │   ├── installPrompt.ts    # Catches the browser's install event; useInstallPrompt()
    │   ├── InstallHint.tsx     # "Add to home screen" hint on phones, dismissible (+ test)
    │   └── reloadOnNewRelease.ts # Reloads a tab whose page files were replaced by a release (+ test)
    ├── App.jsx                 # BrowserRouter + full route map. Marketing at / (+ /privacy, /terms); app namespaced under /app/*; RequireGuest (login/register) + RequireAuth (/app/settings) wrappers; param-preserving redirects from old top-level app paths. See "Route map" below
    ├── main.jsx                # React root mount — calls initSentry(), then initPostHog(), before render
    ├── sentry.ts               # Sentry (@sentry/react) init + the few Sentry functions the app uses — DSN-gated on VITE_SENTRY_DSN, no PII/replay/tracing (DECISIONS.md § "Error monitoring via Sentry (frontend)")
    ├── sentry.test.js          # vitest — initSentry() no-ops without a DSN
    ├── posthog.ts              # PostHog (posthog-js) init + withPostHog(fn) — SDK downloaded only when a key is set; key-gated on VITE_POSTHOG_KEY, EU cloud, memory-only persistence, autocapture/replay/pageview OFF (DECISIONS.md § "Product analytics via PostHog (EU cloud)")
    ├── posthog.test.js         # vitest — initPostHog() no-ops without a key
    ├── index.css               # Tailwind 4 import + base styles (no tailwind.config.js; theme lives in CSS)
    ├── palette.css             # The app's colours (Tailwind 3 values, pinned so the v4 upgrade did not shift them)
    ├── App.test.jsx            # vitest — public pages render without the backend; session-gated pages wait for it
    ├── constants.js            # Storage keys: calculators, favourites, install hint, device plans, last calculator, month steps
    ├── types.ts                # Shared types (Auth)
    ├── upcomingFeatures.js     # UPCOMING_FEATURES tracker metadata (Net Worth, Income/Expense): label, Icon, one-line `description` (card copy), coming-soon `blurb` — deliberately NOT in the calculator registry; raw source for trackers.js
    ├── setupTests.js           # vitest setup — jest-dom matchers + a ResizeObserver stub (for recharts in jsdom); wired via vite.config test.setupFiles
    ├── trackers.js             # Published-tracker surface: useLiveTrackers() + useVisibleUpcoming() — runtime hooks over usePublishedTypes (DB-backed publish), replacing the deleted build-time featureFlags.js. Every nav/grid consumer derives from these, never re-filters UPCOMING_FEATURES
    ├── api/
    │   ├── httpClient.js       # Shared fetch wrapper. createApi(baseUrl) + central CSRF injection, stale-CSRF 403 retry (#22), and 401→onUnauthorized hook (#21)
    │   ├── httpClient.test.js  # vitest — CSRF-403 self-heal retry + central 401 handling
    │   ├── analytics.js        # PostHog activation-funnel instrumentation (#177) — one helper per event (calculatorUsed/accountCreated/trackerFirstEntry/upgradeViewed/upgradeClicked) + identify/reset; stores nothing on the device; no-ops until posthog loads (DECISIONS.md § "Product analytics via PostHog (EU cloud)")
    │   ├── analytics.test.js   # vitest — funnel events, nothing stored on the device
    │   ├── authApi.js          # register / login / logout / deleteAccount / getStatus / fetchCsrfToken / forgotPassword / resetPassword / changePassword / changeEmail
    │   ├── calculatorApi.js    # getPublished (public runtime publish surface) / getAll / create / update / remove
    │   ├── adminApi.js         # /api/admin/* — getCalculators / setPublished / getUsers / updateUser / setUserAdmin (superadmin) / deleteUser (#182) / getAnalytics
    │   ├── adminApi.test.js    # vitest — admin endpoint verb + path + body wiring
    │   ├── netWorthApi.js      # /api/net-worth/* — assets/liabilities/investments/realEstate CRUD + getSummary + snapshots
    │   ├── incomeExpenseApi.js # /api/income-expense/* — transactions CRUD (year/month filters) + getSummary + getMonth/putMonth (monthly grid) + listCategories/createCategory/patchCategory (archive/rename)/reorderCategories
    │   └── netWorthApi.test.js # vitest — asserts each endpoint's verb + path + body wiring
    ├── spreadsheet/             # Net worth from a person's own file — pure/browser-only TypeScript, no React, no network (DECISIONS.md § "Net worth from a spreadsheet")
    │   ├── types.ts            # Cell/Sheet/Reading/Source shapes, CATEGORIES, CURRENCIES, SpreadsheetError (message is shown to the person)
    │   ├── openFile.ts         # File → sheets: picks the reader by content, size cap, friendly errors
    │   ├── zip.ts · workbook.ts # Minimal .xlsx reader (DecompressionStream + DOMParser)
    │   ├── delimited.ts        # CSV/TSV/pasted cells → sheet
    │   ├── cells.ts · dates.ts # Amounts, currencies and date headers in English/German notations
    │   ├── vocabulary.ts       # Words that hint at a category, a total, or a budget line (English + German)
    │   ├── layouts.ts          # The three layouts: dates across, dates down/records, plain list
    │   ├── interpret.ts        # Sheets → accounts, dates, skipped totals; joins one-sheet-per-year files
    │   ├── figures.ts          # Net worth history, categories, changes, check against the sheet's own total
    │   ├── corrections.ts      # Manual fixes by account name, re-applied to the next version of the file
    │   ├── deviceStore.ts      # Opt-in copy in localStorage (version: 1 blob via migrate())
    │   ├── example.ts          # Made-up sheet behind "Show me an example"
    │   └── *.test.ts · fixtures/ # Unit tests + small .xlsx files with made-up numbers
    ├── utils/
    │   ├── format.js           # Shared fmt() — replaces 12 local copies, supports custom currency
    │   ├── dates.js            # localIsoDate() — the ONE client-side "today → YYYY-MM-DD" (user-local, never toISOString()/UTC; #285)
    │   ├── scrubUrls.ts        # Strips query strings and password-reset tokens from URLs before they go to PostHog/Sentry
    │   ├── scrubUrls.test.ts   # vitest — scrubUrls()
    │   ├── format.test.js      # vitest unit tests for fmt() (compact ladder, currency, display ceiling)
    │   ├── migrateCalcData.js  # migrate() / stripVersion() / injectVersion() — saved-data versioning
    │   └── migrateCalcData.test.js # vitest unit tests for the migration engine (sankey v1→v2, idempotency, version guards)
    ├── storage/                # What the app keeps in this browser (versioned, validated on load)
    │   ├── devicePlans.ts      # Calculations saved without an account
    │   ├── devicePlans.test.ts
    │   ├── lastCalculator.ts   # Which calculator was open last (no numbers)
    │   └── monthSteps.ts       # Ticked steps of the "This month" page
    ├── calculators/
    │   ├── registry.js                     # ← ONLY file to touch when adding a calculator. Exports CALCULATORS/CALC_MAP/VALID_TYPES + DEFAULT_PUBLISHED_* (build-time fallback for the runtime publish surface)
    │   ├── usePublished.js                 # Runtime publish surface — usePublishedTypes/usePublishedCalculators (reads GET /api/calculators/published; module-store, no Context); registry defaults as fallback. invalidatePublished() after an admin toggle
    │   ├── usePublished.test.js            # vitest — fallback-to-defaults then adopt-fetched-set
    │   ├── tileArt.ts                      # SVG pictures for the phone start screen, one per calculator
    │   ├── core/                           # Formulas as typed pure functions, shared by both layouts
    │   │   ├── types.ts                    # FieldValue + toNumber()
    │   │   ├── cashflow.ts                 # Cash Flow data shape, totals, and the guard for loaded or linked data
    │   │   └── <calculator>.ts             # One per calculator: X_DEFAULTS, XInputs, XResult, calculate()
    │   ├── phone/                          # Phone layouts: FieldsPhone + one spec per calculator; own views for Debt Payoff and Cash Flow
    │   │   ├── FieldsPhone.tsx             # Shared view for calculators made only of number fields
    │   │   ├── <calculator>.ts             # Its spec: fields, chart, answer, text per chart point
    │   │   ├── fields.ts, format.ts        # Field builders and number/time wording for the specs
    │   │   ├── CompoundInterestPhone.tsx   # FieldsPhone plus the contribution switch
    │   │   ├── DebtPayoffPhone.tsx
    │   │   ├── CashflowPhone.tsx
    │   │   └── views.test.ts               # Every spec at default, empty, smallest and largest inputs
    │   ├── FIRECalculator.jsx
    │   ├── CompoundInterestCalculator.jsx
    │   ├── SankeyChart.jsx                # The d3 drawing, used by both layouts
    │   ├── SankeyDiagram.jsx              # v2: nested income/expense_groups, 4-col diagram, currency+%/permalink. Two-slice state, calls migrate/stripVersion directly
    │   ├── InvestmentFeeCalculator.jsx
    │   ├── InflationCalculator.jsx
    │   ├── DividendCalculator.jsx
    │   ├── WithdrawalPlanCalculator.jsx
    │   ├── DebtPayoffCalculator.jsx       # Uses useCalculatorInputs + setInputs for array ops
    │   ├── MortgageCalculator.jsx
    │   ├── CoastFIRECalculator.jsx
    │   ├── EmergencyFundCalculator.jsx
    │   └── BaristaFIRECalculator.jsx
    ├── components/
    │   ├── ui/                 # Shared primitives used across all calculators and pages
    │   │   ├── StatCard.jsx
    │   │   ├── NumInput.jsx
    │   │   ├── ChartTooltip.jsx
    │   │   ├── SaveNameModal.jsx
    │   │   ├── DeleteAccountModal.jsx     # Password-confirmed account deletion modal
    │   │   ├── GithubIcon.tsx             # GitHub mark (lucide dropped brand icons)
    │   │   └── CalculatorSkeleton.jsx     # Loading skeleton for lazy calculator chunks
    │   ├── spreadsheet/                   # OpenSpreadsheet, NetWorthResult, SheetPreview, AccountList (consumed by SpreadsheetNetWorthPage)
    │   ├── wealth/                        # Net Worth tracker components (consumed by WealthPage)
    │   │   ├── categories.js              # Per-tab field/column configs + enum options (values mirror backend net_worth_types.py); gain/loss columns use derive() from overviewSelectors
    │   │   ├── overviewSelectors.js       # Pure Overview derivation — per-item gain (asset/investment/property, mirrors backend), debtToAssetRatio, snapshotDelta, liabilitiesBreakdown (incl. mortgages slice)
    │   │   ├── CategoryManager.jsx        # Generic add/edit form + table for one category; driven by a categories.js config (supports derived + gainloss columns)
    │   │   ├── Dashboard.jsx              # Overview tab — recharts allocation pie + category bar + category cards + liabilities breakdown + net-worth-over-time line (with delta-vs-last) + "take snapshot"
    │   │   ├── managerHelpers.js          # Pure helpers (buildPayload/canSubmit/initialForm/formFromRow/formatCell/deriveCell/gainTone)
    │   │   ├── managerHelpers.test.js     # vitest unit tests for the helpers
    │   │   ├── overviewSelectors.test.js  # vitest — gain reconciliation, debt ratio, snapshot delta, liabilities breakdown
    │   │   ├── CategoryManager.test.jsx   # RTL — render/add/edit/delete/validation
    │   │   └── Dashboard.test.jsx         # RTL — summary figures, chart sections, snapshot action
    │   ├── income/                        # Income & Expense tracker components (consumed by IncomeExpensePage)
    │   │   ├── incomeExpenseOptions.js    # TYPE_OPTIONS + default CATEGORY_OPTIONS (fallback; live options come from /categories via activeCategoryOptions/categoryLabel) + RECURRENCE_UNIT_OPTIONS/recurrenceLabel + MONTH_NAMES
    │   │   ├── TransactionsPanel.jsx      # Filters (year/month server-side + type/category/amount-range/date-range client-side) → add/edit form → paginated table (30/page)
    │   │   ├── MonthlyEntryPanel.jsx      # Monthly-entry tab — bulk month grid: month/year picker + top/bottom Save, per-category toned NumInputs (Enter advances), read-only manual sums + recurring projections ("Apply recurring" fills empty fields), inline add (capped 20/type) / rename / drag-reorder / archive-restore (collapsed Archived list), section totals + net → hook saveMonth
    │   │   ├── BudgetsTeaser.jsx           # Budgets tab — static coming-soon teaser for per-category budgets fed by tracker data (project.md § Future backlog)
    │   │   ├── BulkUploadTeaser.jsx        # Bulk-upload tab — static coming-soon teaser for bank-statement import (CSV v0.16.1 / PDF backlog #296); no upload surface wired
    │   │   ├── cashflowSelectors.js       # Pure Overview derivation — monthlyIncomeStats (avg/median), categoryBreakdown (year/month slice of the txn list); single source for month/year filtering
    │   │   ├── recurrence.js              # Pure forecast projection — projectRecurring/forecastByMonth + recurringByCategoryForMonth (per-category sums for one month, feeds the grid's recurring display): read-time only, never persisted
    │   │   └── CashflowDashboard.jsx      # Overview tab — recharts: per-month income AND expenses (one avg/median toggle), monthly income-vs-expense bar (with recurrence forecast), category pie with Expenses/Income toggle (year or month-scoped; forecast-only months explained), windowed year selector
    │   ├── AppFooter.jsx                  # Compact single-row legal footer (© line + Privacy/Terms/Imprint/Source) — rendered once by AppShell, so it appears on every /app page
    │   ├── phone/                         # Phone-only UI (below lg), see DECISIONS.md § "Phone layout"
    │   │   ├── BottomNav.tsx              # Main navigation on phones; the tracker tab follows the runtime publish state
    │   │   ├── PhoneTopBar.tsx            # Brand bar of the main phone screens
    │   │   ├── TrackerTopBar.tsx          # Same, plus a switch between the live trackers
    │   │   ├── PhoneHome.tsx              # /app on phones: one suggestion + calculator tiles with filters
    │   │   ├── CalculatorTile.tsx         # Picture tile (art from calculators/tileArt.ts)
    │   │   ├── PhoneCalculatorHeader.tsx  # Back, title, explanation sheet, save, save messages
    │   │   ├── ResultPanel.tsx            # Pinned result + chart you can drag along; chartShape.ts builds the SVG paths
    │   │   ├── SliderField.tsx            # Slider + tappable number
    │   │   ├── NumberPad.tsx              # Own number pad; numberField.ts has its rules (limits, decimals, formatting)
    │   │   ├── numberField.test.ts        # vitest — number pad rules
    │   │   ├── SegmentedControl.tsx       # Two to four choices in a row
    │   │   ├── Sheet.tsx                  # Panel from the bottom, native <dialog>
    │   │   └── PlanList.tsx               # Saved calculations with rename and delete (YouPage)
    │   ├── AppShell.tsx                   # In-app layout shell — AppSidebar from lg up, BottomNav below, content, AppFooter. Wraps every /app page except settings and coming-soon
    │   ├── AppSidebar.jsx                 # THE shared desktop sidebar — three sibling top-level categories (Calculators expandable→muted calcs, Net Worth, Income & Expenses, all flag-gated) + collapse toggle + optional saved-calcs slot + UserFooter
    │   ├── CalculatorHeader.jsx           # Desktop header: title, save button, status pill, "New" button
    │   ├── CalculatorExplainer.jsx        # ← "What is X?" gradient banner, driven by registry data
    │   ├── SavedCalculationsSidebar.jsx   # List of saved calcs with click-to-deselect on active item (injected into AppSidebar's slot by CalculatorPage)
    │   ├── AuthCardShell.jsx              # Presentational chrome (gray page + top bar + white card + badge/title/subtitle/footer) for the auth family; used by AuthForm + Forgot/Reset pages
    │   ├── AuthForm.jsx                   # Shared email+password form for LoginPage + RegisterPage (renders inside AuthCardShell)
    │   ├── NeedsConnection.tsx            # Shown instead of an account page when the session check got no answer
    │   ├── CanonicalLink.tsx              # Keeps the canonical address right while navigating
    │   ├── LoadingScreen.tsx              # Full-page spinner for page chunks and the session check
    │   ├── ErrorBoundary.jsx              # Top-level render-error boundary (wraps Routes in App.jsx) — fallback with Reload + Back-to-calculators instead of a white screen (#23); reports the crash to Sentry (#174)
    │   ├── ErrorBoundary.test.jsx         # vitest — fallback on a thrown child, children pass through otherwise, and the crash is reported to Sentry
    │   └── UserFooter.jsx                 # Authenticated-user footer (email + Settings link + sign out + delete account modal)
    ├── hooks/
    │   ├── useAuth.js                 # login / logout / register / deleteAccount + session rehydration
    │   ├── useCalculatorData.js       # Saved-calculations CRUD via API
    │   ├── useDevicePlans.ts          # Same functions as useCalculatorData, for storage/devicePlans.ts
    │   ├── useIsPhone.ts              # True below lg; only for markup that differs, otherwise use lg: classes
    │   ├── useNetWorthData.js         # Net Worth data layer — fetches resources + summary + snapshots; CRUD methods that refetch on success
    │   ├── useSpreadsheetNetWorth.ts  # State for the no-account net worth page — open file, corrections, opt-in device copy
    │   ├── useIncomeExpenseData.js    # Income & Expense data layer — year/month-filtered transactions + summary + user categories; CRUD + saveMonth (monthly grid) + addCategory/setCategoryArchived/renameCategory/reorderCategories that refetch in the BACKGROUND (panels stay mounted — unsaved grid input survives)
    │   ├── useCalculatorInputs.js     # Input state plumbing (state + sync + onChange + version migration)
    │   ├── useSave.js                 # Save flow + status states. Strips version key before sending. Resets on type change.
    │   ├── useFavourites.js           # Per-user favourites via localStorage
    │   ├── useSidebarCollapse.js      # Session-scoped sidebar collapse state — module-level boolean via useSyncExternalStore, persists across navigation (no storage/Context/store)
    │   ├── useHydrated.ts             # False until React has taken over prerendered HTML
    │   └── useDocumentTitle.js        # Sets document.title per route; public pages read it from pageMeta.ts
    ├── marketing/                     # Public marketing surface (parallel to calculators/) — consumed only by the landing + legal pages
    │   ├── links.js                   # Single source for GITHUB_URL + CONTACT_EMAIL placeholder (used by nav/strip/footer/legal)
    │   ├── MarketingNav.jsx           # Sticky light 3-col top nav (max-w-6xl): wordmark left · centered sections (Your spreadsheet/Calculators, current page gray-900 semibold + aria-current) · "Log in" + blue "Open app" right ("Open app" only when authed); mobile disclosure menu
    │   ├── MarketingNav.test.jsx      # vitest/RTL — sections + auth control + active-state marking
    │   ├── MarketingPageHero.jsx      # Shared hero for the section pages (Guide/Comparison/ETFs): amber eyebrow → 44px H1 → gray sub, centered, 72px top pad; page extras via children
    │   ├── SuperadminPreview.jsx      # Route-level gate for marketing drafts (auth.user.is_superadmin → preview, else fallback) + SuperadminPreviewBanner (amber under-nav notice). UI-only content preview — no backend data, deliberately not three-layer gated
    │   ├── SuperadminPreview.test.jsx # vitest/RTL — anonymous/normal/admin → coming-soon; superadmin → draft page + banner
    │   ├── exampleSheet.ts            # The app's example spreadsheet, prepared for the homepage drawings
    │   ├── exampleAnswers.ts          # What each calculator answers with its starting numbers, calculated by calculators/core/
    │   ├── exampleAnswers.test.ts     # vitest — every calculator has an answer; the example accounts add up
    │   ├── Hero.jsx                   # Badge + headline + subline + CTAs (primary → /app/net-worth/spreadsheet, secondary → /app) + trust row; shows SpreadsheetPicture
    │   ├── SpreadsheetPicture.tsx     # Homepage picture: the example spreadsheet and the net worth it gives
    │   ├── CalculatorShowcase.tsx     # A sheet with one row per published calculator (usePublishedCalculators + registry): question and example answer, links straight to /app/calculator/:type; + the live tracker cards
    │   ├── SpreadsheetSteps.tsx       # "Nothing to type in one by one" — how opening your own spreadsheet works, in three steps
    │   ├── ValueProps.jsx             # Four true value props (free, no-signup, save, privacy) on a gray-50 band
    │   ├── CtaBand.jsx                # Closing call to action
    │   ├── MarketingFooter.jsx        # Privacy/Terms/Imprint links + "View source on GitHub" button, © line, not-financial-advice line; `slim` prop = one-row variant (wordmark + legal links + ©) for the section pages
    │   └── LegalLayout.jsx            # Shared prose chrome for legal pages (reuses MarketingNav + MarketingFooter)
    └── pages/
        ├── MarketingLandingPage.jsx # / — public marketing landing; composes src/marketing/*; auth-adaptive nav (no redirect for logged-in visitors)
        ├── MarketingComingSoonPage.jsx # /guide, /comparison, /etfs-stocks — Beta "coming soon" placeholders (one component, title/blurb per route); the PUBLIC face of those routes (SuperadminPreview fallback); full surfaces are later cycles (project.md § Future)
        ├── GuidePage.jsx          # /guide draft (superadmin-only via SuperadminPreview) — education hub: hero + search + category chips (client-side filter), featured article, 3-col grid, video strip, newsletter band; all content local placeholders pending a CMS pipeline
        ├── GuidePage.test.jsx     # RTL — hero/sections smoke + chip/search filtering + empty state
        ├── ComparisonPage.jsx     # /comparison draft (superadmin-only) — affiliate comparisons: hero + above-the-fold disclosure pill, 4 category tiles, brokers table w/ OUR PICK row, "How we rate"; placeholder data; affiliate placeholders rel="sponsored nofollow"
        ├── ComparisonPage.test.jsx # RTL — hero/disclosure/tiles/table/OUR PICK/rel attribute/How-we-rate
        ├── EtfsStocksPage.jsx     # /etfs-stocks draft (superadmin-only) — instrument lookup: hero + search + static filter pills, quick-links, results table (type pills, signed 1Y/5Y perf), cross-sell band → /app; static local placeholders, NO market-data API yet
        ├── EtfsStocksPage.test.jsx # RTL — hero/pills/quick-links/results table/cross-sell smoke
        ├── PrivacyPage.jsx        # /privacy — privacy policy on LegalLayout; written against actual data practices
        ├── TermsPage.jsx          # /terms — terms of service on LegalLayout; educational-tools-not-advice disclaimer
        ├── ImprintPage.jsx        # /imprint — imprint/Impressum on LegalLayout; placeholder operator details to complete before launch
        ├── CalculatorPage.jsx     # /app/calculator/:type — orchestrator; renders explainer + lazy calc inside Suspense
        ├── LandingPage.jsx        # /app — desktop: calculator grid + filter tabs + favourites + coming-soon cards; phones: components/phone/PhoneHome
        ├── ThisMonthPage.tsx      # /app/this-month — three monthly steps to tick off (stored on the device)
        ├── YouPage.tsx            # /app/you — saved calculations (account + this device) and the account
        ├── ComingSoonPage.jsx     # /app/coming-soon/:slug — build-in-public teaser page for an upcoming tracker; unknown slug redirects to /app like an unknown calc type
        ├── SpreadsheetNetWorthPage.tsx # /app/net-worth without an account, and /app/net-worth/spreadsheet for everyone — net worth from the person's own file (+ .test.tsx)
        ├── WealthPage.jsx         # /app/net-worth when signed in — Net Worth tracker: sticky NW/assets/liabilities bar + tabs + Overview dashboard + category panels
        ├── WealthPage.test.jsx    # RTL — sticky summary, default Overview, tab switch renders the category manager
        ├── IncomeExpensePage.jsx  # /app/income-expenses (auth-guarded, ships dark) — Income & Expense tracker: sticky Income/Expense/Net bar + tabs (Overview #124, Transactions #123)
        ├── LoginPage.jsx          # Thin wrapper around AuthForm (+ "Forgot password?" link)
        ├── RegisterPage.jsx       # Thin wrapper around AuthForm
        ├── ForgotPasswordPage.jsx # /forgot-password — email field; always shows the same neutral "check your inbox" state
        ├── NotFoundPage.tsx       # Unknown address
        ├── ResetPasswordPage.jsx  # /reset-password/:token — new password + confirm; success / generic-invalid-link / weak-password states
        ├── SettingsPage.jsx       # /app/settings (auth-guarded) — account email + Premium teaser (#177 upgrade events) + change password + change email + "Your data" export download (#180) + danger zone (DeleteAccountModal)
        └── admin/                 # /admin — internal admin-only portal (RequireAdmin gate; invisible to non-admins). Phase 12 — Admin Control Center
            ├── AdminPage.jsx      # Shell: dark sticky top bar (wordmark + 3 tabs + "internal · /admin" badge + avatar), switches Overview/Analytics/Users
            ├── AdminOverview.jsx  # Project Status — stat strip + calculator catalog table with live publish toggles (optimistic + rollback; invalidatePublished on success)
            ├── AdminAnalytics.jsx # Analytics screen — DB signup KPIs + GA4 traffic (VendorStatus-gated) + PostHog activation funnel & most-used calculators (#178), per-vendor empty states
            └── AdminUsers.jsx     # Users screen — search/tier chips, tier menu (tier / suspend / admin-role) + support tools (#182: export-data link, two-step delete confirm mirroring the server guards)
```

### Frontend environment variables (Vercel)

The frontend ships **no `VITE_`-prefixed variables** — nothing about the backend
is baked into the client bundle. The one deploy-time variable is read at the edge:

| Variable | Read by | Scope | Notes |
|----------|---------|-------|-------|
| `BACKEND_ORIGIN` | `middleware.js` (Vercel Edge, at request time) | Set **twice** — Production → prod Render URL, Preview → staging Render URL | Server/edge-only (unprefixed), so it never reaches client JS. Unset → middleware returns `502`. See `docs/DEPLOYMENT.md` + `DECISIONS.md` § "API proxy target is environment-driven". |

---

## Route map

Defined in `frontend/src/App.jsx`. The marketing surface owns `/`; the app lives
under `/app/*`; the auth doors stay top-level (shared between marketing and app).
Every old top-level app path redirects (param-preserving) to its `/app` home so
existing links and staging bookmarks survive. Public pages are served as
built HTML, the rest as `shell.html` (`vercel.json`); unknown addresses are a 404.

| Path | Page / behaviour | Guard |
|------|------------------|-------|
| `/` | `MarketingLandingPage` (logged-in users see it too — no redirect) | — |
| `/guide` | `GuidePage` draft for superadmins; `MarketingComingSoonPage` for everyone else | `SuperadminPreview` (UI-only content preview) |
| `/comparison` | `ComparisonPage` draft for superadmins; coming-soon otherwise | `SuperadminPreview` |
| `/etfs-stocks` | `EtfsStocksPage` draft for superadmins; coming-soon otherwise | `SuperadminPreview` |
| `/privacy` | `PrivacyPage` | — |
| `/terms` | `TermsPage` | — |
| `/imprint` | `ImprintPage` | — |
| `/app` | `LandingPage` (in-app grid) | — |
| `/app/calculator/:type` | `CalculatorPage` | unpublished/unknown type → `/app` |
| `/app/coming-soon/:slug` | `ComingSoonPage` | unknown slug → `/app` |
| `/app/settings` | `SettingsPage` | `RequireAuth` (→ `/login`, `from: /app/settings`) |
| `/login`, `/register` | `LoginPage` / `RegisterPage` | `RequireGuest` (authed → `/app`) |
| `/forgot-password` | `ForgotPasswordPage` | — (public) |
| `/reset-password/:token` | `ResetPasswordPage` | — (public) |
| `/calculator/:type` | → `/app/calculator/:type` | redirect (param-preserving) |
| `/coming-soon/:slug` | → `/app/coming-soon/:slug` | redirect (param-preserving) |
| `/settings` | → `/app/settings` | redirect |
| `*` | `NotFoundPage` (status 404) | — |

**Auth return-to flow:** an anonymous user who clicks Save on a calculator has
their inputs stashed in `sessionStorage` (keyed by calc *type*, so it's
path-independent), then is sent to `/login` with `state.from =
/app/calculator/:type`. On success they're returned there and `CalculatorPage`
rehydrates the inputs. The `from` fallback for a bare nav "Sign in" is `/app`.

## Registry entry shape

Every entry in `frontend/src/calculators/registry.js` has this shape. All fields are required.

```js
{
  type:        'fire',                              // unique slug, matches backend calc_types.py
  published:   true,                                // REQUIRED — true = visible in the public app
  label:       'FIRE Calculator',                   // shown in nav + page header
  subtitle:    'Financial Independence',            // shown on landing-page card
  description: 'Calculate your path to ...',        // landing-page card copy
  explainer: {                                      // banner on calculator page
    heading: 'What is FIRE?',
    body:    'Financial Independence, Retire Early...',
  },
  category:    'Retirement',                        // 'Retirement' | 'Investing' | 'Budgeting' | 'Debt & Property'
  Icon:        Flame,                               // lucide-react icon
  color:       'text-emerald-500',                  // accent for nav active state, header icon
  gradient:    'from-emerald-500 to-teal-600',      // landing-page card + explainer banner
  badge:       'bg-emerald-100 text-emerald-800',   // landing-page badge styling
  component:   lazy(() => import('./FIRECalculator')),
}
```

**`published`** gates whether a calculator appears in the public app. The MVP
ships with four published calculators — `fire`, `compound`, `emergency_fund`,
`debt_payoff` — and eight unpublished ones that re-enable by flipping the flag.
The user-facing surface derives from this flag, never from a hand-kept list:

| Export | Derives from | Consumed by |
|--------|-------------|-------------|
| `CALCULATORS` | source of truth (all 12) | `CALC_MAP`, `VALID_TYPES`, the published exports |
| `CALC_MAP` / `VALID_TYPES` | all 12 | `CalculatorPage` lookup; `VALID_TYPES` mirrors backend `calc_types.py` |
| `PUBLISHED_CALCULATORS` / `PUBLISHED_TYPES` | `published: true` | sidebar nav, landing grid + tabs, favourites filter, routing guard |
| `CATEGORIES` | `PUBLISHED_CALCULATORS` | sidebar + landing tabs (empty categories never render) |

See `DECISIONS.md` § "MVP narrowing via `published` flag".

---

## Key Conventions

### Frontend

| Convention | Detail |
|-----------|--------|
| Calculator inputs | Use `useCalculatorInputs({ defaults, initialData, onDataChange, calcType })` — returns `{ inputs, set, setInputs }`. Use `set('field')` for scalars, `setInputs(prev => ...)` for nested arrays |
| Calculator DEFAULTS | Must include `version: 1` as the first field. Bump and add a migration in `migrateCalcData.js` whenever you rename/restructure a saved field |
| Number formatting | `import { fmt } from '../utils/format'` — never write a local `fmt()`. `fmt(1500)` → `"$1.5K"`. Compact ladder is K/M/B/T with a `$999T+` display ceiling so extreme-but-valid magnitudes never render as overflow strings. Pass `{ currency: '€' }` or `{ thousandDecimals: 0 }` for variants |
| Numeric input bounds | Every calculator `NumInput` passes `min`/`max` (monetary fields `0…1e9`, rates `0…30–50%`, periods `1…100`). `NumInput` **clamps on change** — native `min`/`max` only constrain the spinner and don't stop typed/pasted values, so the clamp is the real guard. New calculators must pass bounds to comply |
| Derived metrics | Computed ratios/percentages that bypass `fmt()` (Money Multiplier, Interest %, Coverage %, ROI) route through `finiteOr(value, fallback)` from `utils/format.js` so a zero denominator or non-finite result renders the fallback, never `Infinity`/`NaN` |
| Calculator explainers | Driven by `registry.js`'s `explainer: { heading, body }`. Rendered once in `CalculatorPage` above the Suspense boundary via `<CalculatorExplainer>`. Calculator components must NOT render their own explainer |
| Shared UI | All reusable primitives live in `src/components/ui/`. Larger composed components (sidebar, header, explainer, footer, auth form) live one level up in `src/components/` |
| Auth state | Owned by `App.jsx` via `useAuth`, passed down as props — no Context |
| Auth pages | Both `LoginPage` and `RegisterPage` are thin wrappers around `<AuthForm>` — only badge, copy, and submit handler differ |
| User footer | The authenticated-user block (email + sign out + delete account modal) is `<UserFooter>` — rendered in `AppSidebar` (`variant="compact"`) and on `YouPage` for phones (`variant="roomy"`). Owns the delete-modal state internally. |
| Save logic | Fully encapsulated in `src/hooks/useSave.js`. Uses `stripVersion()` so the internal `__v` key never reaches the backend. Resets `activeSavedCalcId` on calculator type change |
| New / deselect | "New" button on header (visible only when a record is loaded) and click-on-active in saved sidebar both detach from `activeSavedCalcId` without resetting inputs |
| Favourites | Stored in `localStorage` keyed by `sm_favourites_${user.id}` — per-user, no backend needed. Logic in `useFavourites.js` |
| Storage keys | Never hardcode — always import from `src/constants.js` |
| Calculator imports | Each calculator imports `StatCard`, `NumInput`, `ChartTooltip` from `'../components/ui/'` |
| Lazy loading | All calculator components use `lazy()` in `registry.js` — `CalculatorPage` wraps render in `<Suspense>` with `CalculatorSkeleton` fallback |
| Sidebar nav | Grouped by category, collapsible — active category expanded by default |
| API calls | All go through `httpClient.createApi(baseUrl)`. Never call `fetch` directly from a feature module. New API namespaces just add one file in `src/api/` |
| CSRF | Token fetched on app mount via `authApi.fetchCsrfToken()`, stored in memory in `authApi`. `httpClient` injects it as `X-CSRF-Token` on all mutating requests via a getter registered by `authApi` at load time |
| Mobile-first floors | Base classes target the 375px phone; `sm:`/`lg:` prefixes restore the current desktop look (desktop stays visually unchanged). Body text ≥ `text-sm` on mobile (`text-xs` only for true captions); interactive elements ≥ 44px hit area on mobile (`min-h-[44px]` / `py-2.5`, reverted at `sm:`); numeric & text inputs use `text-base sm:text-sm` + an `inputMode` so phones show the right keypad and iOS doesn't zoom on focus. |
| Phone navigation | Below `lg` there is no sidebar: `AppShell` shows `BottomNav`, or nothing inside a calculator (`bottomNav={false}`), where `PhoneCalculatorHeader` has a back button. Fixed and sticky bars add `env(safe-area-inset-*)` |

### Backend

| Convention | Detail |
|-----------|--------|
| Calculator types | Defined once in `calc_types.py`. `calculator_schema.py` and `db_init.py` both import `VALID_CALC_TYPES` from there |
| IDOR protection | Every query on `saved_calculators` includes `AND user_id = ?` — users cannot access each other's data. Same rule for upcoming tracker tables |
| Rate limiting | `limiter` instance defined in `app.py`, imported by route files. Set per-route with `@limiter.limit()` |
| Security headers | Flask-Talisman in `app.py` — `X-Frame-Options: DENY`, `X-Content-Type-Options: nosniff`, `Referrer-Policy`, HTTPS redirect in prod |
| CSRF | Token generated by `GET /api/auth/csrf-token`, stored in server-side session. `@csrf_protect` decorator verifies `X-CSRF-Token` header on every mutating route. `clear_session()` preserves the token across logout |
| Password rules | Enforced in `user_schema.py` — 8+ chars, at least 1 letter, at least 1 number |
| Account deletion | `DELETE /api/auth/account` requires password confirmation. Cascades to all saved calculations via `ON DELETE CASCADE` |
| Session expiry | 30 days (`PERMANENT_SESSION_LIFETIME`) — set in `config.py` |
| Secret key | App exits at startup if key is missing, under 32 chars, or still the placeholder value |
| Config | All sensitive values read from `.env` via `python-dotenv` — nothing hardcoded in `config.py` |

---

## Adding a New API Namespace

If you need a new API surface (e.g. `netWorthApi.js`, `transactionsApi.js`, `settingsApi.js`):

1. Create `frontend/src/api/yourApi.js`
2. `import { createApi } from './httpClient'` and `const api = createApi('/api/your-prefix')`
3. Export `{ get, post, put, delete }` calls — CSRF, credentials, JSON parsing are handled automatically
4. No need to touch `httpClient.js` or `authApi.js`

---

## Adding a New Calculator (legacy — no more calculators planned)

The 12 existing calculators are the full set. This recipe is retained for reference in case the decision is reversed.

1. Create component in `frontend/src/calculators/` using `useCalculatorInputs` + `fmt` + `version: 1` in DEFAULTS. Do NOT render an explainer in the component.
2. Add entry to `registry.js` with all required fields (including `explainer: { heading, body }`)
3. Add type string to `backend/calc_types.py` (single source — `schemas/calculator_schema.py` and `db_init.py` both import `VALID_CALC_TYPES` from here)
4. Run `python db_init.py`

---

## Versioning Saved Data — How To

When you change a saved-data shape (rename a field, change units, restructure):

1. Bump `DEFAULTS.version` (e.g. `version: 1` → `version: 2`)
2. Add a migration step in `frontend/src/utils/migrateCalcData.js`:
   ```js
   const MIGRATIONS = {
     fire: {
       2: (data) => ({
         ...data,
         savings_pct: data.savings_rate,        // rename
         savings_rate: undefined,
       }),
     },
   }
   ```
3. Old saved records load through this migration automatically.
4. The `__v` key is stripped on save so the backend stores only user-input fields.

**Forward-compat note:** if a client sees a saved record with a higher version than its `DEFAULTS.version`, it logs a warning and uses the data as-is rather than downgrading.

**Live example — Sankey v1→v2:** Sankey is the first calculator to use this in production. Its migration wraps the old flat `expense_categories[]` into a single nested `expense_groups[]` entry labelled "Expenses". See the `sankey` block in `migrateCalcData.js` for a real, non-trivial migration (it's also idempotent — re-running on a v2 record is a no-op).

**This rule extends to the upcoming trackers.** Net worth entries, transactions, settings, anything user-scoped that's stored — same versioning pattern from day one.

---

## Upcoming structural changes

The tree above is the *current* state, not the final one. Planned surfaces that
will add new files/tables — the Net Worth and Income/Expense trackers, the
tier/entitlement system, and i18n — are tracked in `project.md` § "Future"; their
rationale and open questions live in `DECISIONS.md` § "Decisions still to make".
