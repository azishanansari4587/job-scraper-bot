# UAE / Gulf Job Hunter — Implementation Plan (`PLAN.md`)

## Phase 0: Audit & Verification of Current State

### Confirmation & Corrections to Section 2

All 14 problems listed in Section 2 of the master prompt were verified against the repository:

1. **`src/config/env.js` hardcoded secrets (Confirmed):** Lines 9 (`DB_PASSWORD` fallback `'Zis4587860@'`) and 35 (`OLLAMA_API_KEY` fallback) contain real-looking credentials committed in git history. Also `config.clerk` is referenced in `src/api/middleware/auth.js` (`config.clerk?.secretKey`) but not defined in `env.js`.
2. **Committed personal PDFs & debug PNG (Confirmed):** `data/resumes/*.pdf` (4 files), `data/uploads/*.pdf` (11 files), and `cutshort-debug.png` are tracked in git. `.gitignore` only excludes `node_modules/`, `.env`, `jobs_data.json`, `dashboard/node_modules/`, `dashboard/dist/`, and `*.log`.
3. **`ScraperManager.saveJobs()` & `userId` threading (Confirmed, partially patched in working tree):** Original `HEAD` ignored `userId` in `runAll`, `runSingle`, `runCustom`, `saveJobs`, `runScraper.js`, and `Scheduler`. Early session edits added `userId = 'system'` defaults; Phase 1 will align global cron with a configured `SYSTEM_OWNER_USER_ID` (from env) instead of `'system'` when desired, and make `ScraperRun.userId` consistent.
4. **`jobRoutes.js` `/stats` & `ScraperRun` (Confirmed, partially patched in working tree):** `GET /api/jobs/stats` queried `ScraperRun` by `userId` when `ScraperRun` had no `userId` column. Early session edits added `userId` to `ScraperRun.js`; Phase 1/2 will formalize this via SQL migration.
5. **`jobRoutes.js` `GET /suggestions` shadowed by `GET /:id` (Confirmed, fixed in working tree):** Early session edit moved `/suggestions` above `/:id`.
6. **`BaseScraper` / scrapers only read list cards (Confirmed):** All 10 scrapers (`BaytScraper`, `GulfTalentScraper`, `NaukriGulfScraper`, `IndeedScraper`, `LinkedInScraper`, `IntershalaScraper`, `WellfoundScraper`, `GlassdoorScraper`, `OttaScraper`, `DiceScraper`) only parse list cards; `description` is left empty (except `IntershalaScraper` setting `Duration: ...`), and `experienceLevel` is dropped in `saveJobs()`.
7. **`emailNotifier.js` line 122 (`job.salary`) (Confirmed + Correction):** `emailNotifier.js` uses `job.salary` instead of `job.salaryRange`. **Additional finding:** `src/notifications/telegramNotifier.js` lines 54–55 also use `job.salary` (instead of `job.salaryRange`) and `job.experienceLevel` (which is not on `Job`).
8. **`AutoApplier.js` + `jobRoutes.js` `/:id/apply` (Confirmed):** `AutoApplier.apply` simulates applying (`waitForTimeout(3000)` with submit lines commented out) and returns `success: true`, causing `jobRoutes.js` to set `autoApplied = true` and `status = 'applied'` falsely.
9. **`env.js` & LLM usage (Confirmed):** `resumeService.js`, `resumeSelectorService.js`, and `atsAnalyzerService.js` call `fetch` against `https://api.ollama.ai/v1` with model `llama2`. Only `interviewAIService.js` uses `@google/generative-ai`.
10. **`resumeService.js` grounding & HTML escaping (Confirmed + Correction):** Prompt does not restrict the LLM to source facts, and the fallback template interpolates raw profile strings into HTML unescaped. **Additional finding:** `resumeSelectorService.js` calls `Resume.findAll(...)` without filtering by `userId`, leaking resumes across users if multiple users exist.
11. **`src/scraper.js` dead code (Confirmed):** Legacy standalone script with its own `mysql2` config (`password: ''`) and `INSERT IGNORE INTO jobs` missing `user_id`.
12. **`models/index.js` `sync({ alter: true })` (Confirmed):** Runs `sequelize.sync({ alter: true })` on every boot.
13. **`dashboard/src/components/AdvancedFilters.jsx` (Confirmed + Correction):** `LOCATION_DATA` lacks UAE and GCC countries; `matchScore`, `autoApply`, `visaSponsorship` are dead local state. Also `experience` checkboxes in `AdvancedFilters.jsx` are not wired on the backend `GET /api/jobs` route.
14. **`Scheduler` server-local time (Confirmed):** `checkUserSchedules()` uses local `new Date()` (`getHours()`, `getMinutes()`, `getDay()`) with no `Asia/Dubai` timezone handling.

### Disagreements / Design Refinements with Master Prompt

1. **Composite uniqueness on `jobs` (`user_id`, `job_link`):** Currently `jobs.job_link` is globally `UNIQUE`. Because `jobs.user_id` is multi-tenant (`Clerk userId`), a global unique key on `job_link` prevents two users from saving the same posting. In Phase 2, migration `002_uae_gulf_schema.sql` should replace the global unique index on `job_link` with a composite unique index on `(user_id, job_link)` (or handle per-user `findOrCreate({ where: { userId, jobLink } })`).
2. **`ScraperRun.status` ENUM:** Existing `scraper_runs.status` is `ENUM('running', 'success', 'failed')`. Phase 2 requires `degraded`, so the Phase 2 migration must alter the ENUM to include `'degraded'`.
3. **Offline vs Live Test Separation:** `npm test` (`node --test`) must run 100% offline using `tests/fixtures/` HTML/JSON snapshots and mocked LLM/SMTP transports so CI/local runs are deterministic and free. Live scraper runs and live SMTP/DB checks will be executed separately with explicit evidence logs.
4. **Current Environment Blocker for Live DB Execution:** At the start of Phase 0, Hostinger MySQL (`srv983.hstgr.io:3306`) is reachable over TCP, but rejects login with `Access denied for user 'u185217445_job_scraper'@'5.107.177.233' (using password: YES)`. Phase 1 code, unit tests, and migration files can be written and tested offline immediately, while running the live SQL migration against Hostinger requires the user to whitelist `5.107.177.233` in Hostinger Remote MySQL (and verify `DB_PASSWORD`).

---

## Exact Files & Migrations by Phase

### Phase 1: Safety, Migrations, and Unified LLM Layer
- **Modify:**
  - `.gitignore` (ignore `data/`, `data/**/*.pdf`, `*.png`, `.env*`, allow `!.env.example`)
  - `package.json` (add `"test": "node --test tests/**/*.test.js"` and `"migrate": "node src/scripts/runMigrations.js"`)
  - `src/config/env.js` (remove hardcoded `DB_PASSWORD` and `OLLAMA_API_KEY`; add `SYSTEM_OWNER_USER_ID`, `LLM_PROVIDER`, `GEMINI_MODEL`, `AUTO_SEND`, `DRY_RUN`, `TZ_NAME`; fail fast if required vars are missing)
  - `src/models/index.js` (replace `sync({ alter: true })` with `sync()` + `runMigrations()` from `src/migrations/runner.js`)
  - `src/models/ScraperRun.js` (confirm `userId` mapped to `user_id`)
  - `src/scrapers/ScraperManager.js`, `src/scrapers/BaseScraper.js`, `src/scrapers/CustomScraper.js`, `src/scheduler/index.js` (thread `userId` cleanly; global cron uses `config.scheduler.ownerUserId`)
  - `src/notifications/emailNotifier.js`, `src/notifications/telegramNotifier.js` (use `job.salaryRange || job.salary`)
  - `src/api/services/resumeService.js`, `src/api/services/resumeSelectorService.js`, `src/api/services/atsAnalyzerService.js` (use `src/services/llm.js`; scope `selectBestResume` by `userId`)
- **Add:**
  - `.env.example`
  - `src/services/llm.js` (`generateJSON(prompt, schema)`, `generateText(prompt)` supporting `gemini` default and `ollama` optional, fence stripping, 1 retry on invalid JSON)
  - `src/migrations/runner.js` (idempotent SQL migration runner with `schema_migrations` table)
  - `src/migrations/001_baseline_user_id.sql` (idempotent addition of `scraper_runs.user_id` if missing)
  - `src/scripts/runMigrations.js`
  - `tests/phase1.test.js`
- **Remove / Untrack:**
  - `src/scraper.js` (remove dead legacy script)
  - `git rm --cached` on `data/resumes/*.pdf`, `data/uploads/*.pdf`, `cutshort-debug.png`
- **Checkpoint (c):** Remind user to rotate DB password and Ollama key; provide (do not execute) git history purge commands.

### Phase 2: UAE / Gulf Data Model & Live-Verified Scrapers
- **Add:**
  - `src/migrations/002_uae_gulf_schema.sql` (new `jobs` columns, `user_profiles` columns, `scraper_runs` columns + `'degraded'` status)
  - `src/config/searchTerms.js` (IT & Non-IT seed search terms)
  - `src/utils/normalizers.js` (UAE/GCC location parser, AED salary parser, experience parser, job dedupe hash)
  - `src/scrapers/DubizzleScraper.js`, `src/scrapers/MonsterGulfScraper.js`, `src/scrapers/LaimoonScraper.js`, `src/scrapers/AkhtabootScraper.js`
  - `tests/fixtures/` (saved HTML/JSON snapshots per live-checked portal)
  - `tests/phase2.test.js`
- **Modify:**
  - `src/models/Job.js`, `src/models/UserProfile.js`, `src/models/ScraperRun.js`
  - `src/scrapers/BaseScraper.js` (browser reuse option, pagination up to `MAX_PAGES`, detail page fetching with concurrency 2 and 1–3s jitter, skip URLs already in DB, block/captcha detection -> `degraded`, backoff retries max 2)
  - `src/scrapers/BaytScraper.js`, `src/scrapers/GulfTalentScraper.js`, `src/scrapers/NaukriGulfScraper.js`, `src/scrapers/IndeedScraper.js`, `src/scrapers/LinkedInScraper.js`, `src/scrapers/GlassdoorScraper.js`, `src/scrapers/ScraperManager.js`

### Phase 3: IT / Non-IT Classification & Job Analysis
- **Add:**
  - `src/config/taxonomy.js` (deterministic rule-based classifier for IT + Non-IT sub-categories, plus cached LLM fallback for `UNKNOWN`)
  - `src/services/jobAnalysisService.js` (profile/resume matching, red flags, scam rules + LLM assessment, `MAX_ANALYSIS_PER_RUN` cap, token usage logging)
  - `tests/phase3.test.js`
- **Modify:**
  - `src/scrapers/ScraperManager.js` (auto-classify on save, optional analysis hook)
  - `src/api/routes/jobRoutes.js` (`POST /api/jobs/:id/analyze`)

### Phase 4: Grounded Tailored Resume & Cover Letter
- **Add:**
  - `src/migrations/003_applications_table.sql` (`applications` table)
  - `src/models/Application.js`
  - `src/services/resumeGrounding.js` (fact extraction & verification against source profile + uploaded resumes)
  - `src/services/atsTemplate.js` (HTML-escaped single-column ATS template)
  - `tests/phase4.test.js`
- **Modify:**
  - `src/models/index.js` (register `Application`)
  - `src/api/services/resumeService.js` (structured JSON -> grounding verification + 1 retry -> fixed ATS HTML -> PDF saved under `data/generated/<userId>/<jobId>/Firstname_Lastname_<Role>_<Company>.pdf`, plus 150–200 word cover letter, email subject, and keyword coverage report)

### Phase 5: Email Application from User Mailbox & Review Queue
- **Add:**
  - `src/notifications/applicationMailer.js` (nodemailer Gmail/SMTP sender, attachment size <2 MB guard, `From`/`Reply-To`, `DRY_RUN`, `AUTO_SEND` safety guards: `scamRisk=low`, `matchScore >= AUTO_SEND_MIN_SCORE`, `DAILY_SEND_CAP`, 60–120s delay, max 1 mail per company per 7 days, never same job twice)
  - `src/api/routes/applicationRoutes.js` (`GET /api/applications`, `POST /api/applications/:id/approve-and-send`, `POST /api/applications/:id/skip`, `PATCH /api/applications/:id/status`)
  - `tests/phase5.test.js`
- **Modify:**
  - `src/api/server.js` (mount `/api/applications`)
  - `src/api/routes/jobRoutes.js` (replace simulated `/:id/apply` with `POST /api/jobs/:id/prepare-application` + manual `PATCH /api/jobs/:id/status`; never falsely mark `applied`)
  - `src/scrapers/AutoApplier.js` (refactor into `prepareApplication` orchestrator without simulated form submission)

### Phase 6: Dashboard UAE / Gulf Filters, Detail Drawer & Applications UI
- **Modify:**
  - `dashboard/src/components/AdvancedFilters.jsx` (UAE 7 emirates + GCC in `LOCATION_DATA`, IT / Non-IT / All tabs, sub-category chips, AED salary range, experience range, visa tag, "has contact email", "hide high scam risk", live `matchScore` slider, remove dead `autoApply`/`visaSponsorship` toggles)
  - `dashboard/src/components/JobTable.jsx` (category badge, match score + matched/missing skills, scam badge, AED salary, apply method, **Prepare CV** & **Review and Send** drawer/modal)
  - `dashboard/src/Dashboard.jsx` (add **Applications** tab, pass updated filters)
  - `dashboard/src/services/api.js` (API helpers for `/api/jobs/:id/prepare-application`, `/api/applications`, `/api/applications/:id/approve-and-send`, `/api/applications/:id/skip`)
  - `src/api/routes/jobRoutes.js` (filter params for category, subCategory, emirate, country, salaryMin, experience, hasEmail, hideHighScam, minMatchScore)
- **Add:**
  - `dashboard/src/components/ApplicationsManager.jsx`
  - `dashboard/src/components/ApplicationModal.jsx` (PDF preview/download, cover letter, keyword coverage, exact email review & send)

### Phase 7: Dubai Timezone Scheduler & Daily Digest
- **Modify:**
  - `src/scheduler/index.js` (`Asia/Dubai` / `TZ_NAME` timezone via `Intl.DateTimeFormat`, pass `schedule.userId` & `SYSTEM_OWNER_USER_ID`, full daily pipeline: scrape -> dedupe -> classify -> analyze -> auto-prepare drafts -> single digest with top IT + top Non-IT matches)
  - `src/notifications/emailNotifier.js` (top IT & top Non-IT sections with title, company, emirate, AED salary, match score, link; escape HTML)
  - `tests/phase7.test.js`
