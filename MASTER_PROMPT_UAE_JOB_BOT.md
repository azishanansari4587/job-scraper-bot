# MASTER PROMPT: Convert `job-scraper-bot` into a UAE / Gulf Job Hunter

You are a senior full-stack engineer working inside this repository (`job-scraper-bot`, Node.js + Express + Sequelize/MySQL + Playwright backend, React + Vite + Tailwind dashboard in `/dashboard`, Clerk auth). Convert it into a personal job-hunting assistant for the **UAE and wider Gulf (GCC)** market.

## 0. GOAL

For the logged-in user, the system must:

1. Scrape UAE / Gulf job portals (full job detail, not just list cards).
2. Classify every job as **IT** or **Non-IT** (with sub-category) and let the dashboard filter by it.
3. Analyze each job against the user's profile (match score, matched/missing skills, red flags, scam risk).
4. Prepare a **tailored resume (PDF) and cover letter** per job, using only true facts from the user's own profile and uploaded resumes.
5. Email the application to the employer from the **user's own mailbox** with the resume attached, through a **review-and-approve queue** (auto-send is available but OFF by default, see Phase 5).

## 1. WORKING RULES (follow strictly)

- Start with Phase 0 (audit, no code changes). Then do phases in order. After each phase, post a short report: files changed, commands run, real output as evidence.
- Keep diffs small and in the existing style (CommonJS backend, React + Tailwind + framer-motion frontend). Do not rewrite what works. Add a dependency only if the standard library or an installed package cannot do the job, and name it in your report.
- Never claim something works unless you ran it. For every scraper, run it against the live site and report the real number of jobs parsed. If a site blocks you (403, captcha, login wall), mark that source `degraded` and move on. Do NOT add captcha solving, proxy rotation or anything meant to bypass blocking.
- Never print, log or commit secrets. Never run destructive DB commands (DROP, TRUNCATE, `sync({ force: true })`). Back up before any schema change.
- Stop and ask me only at these checkpoints: (a) before enabling `AUTO_SEND`, (b) when you need real SMTP credentials, (c) before purging git history.
- Write tests with the built-in `node:test` runner. Save HTML/JSON fixtures of each portal in `tests/fixtures/` so parsers are testable offline.

## 2. CURRENT STATE (verified by reading the code; re-verify in Phase 0)

**Stack:** `src/index.js` syncs DB, starts Express (`src/api/server.js`) and cron (`src/scheduler/index.js`). Scrapers extend `src/scrapers/BaseScraper.js` and are registered in `ScraperManager.js`. Models: Job, ScraperRun, UserProfile, Resume, Newsletter, Schedule. Resume tooling: `resumeService.js` (LLM HTML to PDF via Playwright), `resumeSelectorService.js` (LLM picks best uploaded resume), `atsAnalyzerService.js`. Mailer: `src/notifications/emailNotifier.js` (digest only). Auth: Clerk JWT in `middleware/auth.js`.

**Already present for Gulf:** `BaytScraper`, `GulfTalentScraper`, `NaukriGulfScraper`. They use guessed multi-class CSS selectors, read page 1 only, and never open the job detail page. Treat them as unverified.

**Problems found:**

| # | Where | Problem |
|---|-------|---------|
| 1 | `src/config/env.js` lines 9 and 35 | A real-looking DB password and Ollama API key are hardcoded as fallback defaults. They are in git history. |
| 2 | `data/resumes/*.pdf`, `data/uploads/*.pdf` | Personal resume PDFs are committed. `.gitignore` does not exclude `data/`. |
| 3 | `ScraperManager.saveJobs()` (lines 84-111) | `Job.userId` is `allowNull: false` but is never set, so inserts fail. `runAll`, `runSingle`, `runCustom` also ignore the `userId` that `scrapeRoutes.js` passes as the last argument. The scheduler never passes a user either. |
| 4 | `jobRoutes.js` `/stats` (lines 140-143) | Queries `ScraperRun` with `userId`, but `ScraperRun` has no such column. |
| 5 | `jobRoutes.js` | `GET /suggestions` is declared after `GET /:id`, so `/:id` swallows it. |
| 6 | `BaseScraper` / all scrapers | Only list cards are scraped. `description` is never filled, so `extractEmail()`, resume tailoring and job analysis all work with empty text. `experienceLevel` is scraped but dropped in `saveJobs`. |
| 7 | `emailNotifier.js` line 122 | Uses `job.salary`; the model field is `salaryRange`. |
| 8 | `AutoApplier.js` + `jobRoutes.js` `/:id/apply` | `AutoApplier.apply` is simulated (the submit lines are commented out) yet the route marks the job `applied` and `autoApplied = true`. This is a false status. |
| 9 | `src/config/env.js` | Ollama defaults to model `llama2` and an unverified base URL. Only `interviewAIService.js` uses Gemini (`@google/generative-ai`, `GEMINI_API_KEY`); the resume, selector and ATS services still call Ollama. |
| 10 | `resumeService.js` | The prompt has no fact-grounding, so the LLM can invent experience. Fallback template injects profile text as unescaped HTML. |
| 11 | `src/scraper.js` (root of src) | Legacy duplicate with its own DB config and a `jobs` insert without `user_id`. It is dead code. |
| 12 | `models/index.js` | `sequelize.sync({ alter: true })` on every start is risky for a growing schema. |
| 13 | Dashboard `AdvancedFilters.jsx` | `LOCATION_DATA` has no UAE or Gulf. `matchScore`, `autoApply`, `visaSponsorship` are local state only and are not sent to the API. |
| 14 | `Scheduler` | Uses server-local time for per-user schedules. |

## 3. PHASES

### Phase 0: Audit and plan (no code changes)
Read the repo yourself and confirm or correct section 2. Then write `PLAN.md` with the exact files you will add or change per phase, the DB migration you intend to run, and anything in this prompt you disagree with. Continue to Phase 1 without waiting unless you found a blocker.

### Phase 1: Safety and foundation fixes
1. Remove hardcoded secrets from `env.js`. Fail fast at startup with a clear message if required env vars are missing. Create `.env.example` with every variable (no real values).
2. Add `data/`, `*.pdf` under `data/`, `*.png` debug screenshots, and `.env*` (except `.env.example`) to `.gitignore`. Run `git rm --cached` on committed personal files. **Tell me** to rotate the DB password and Ollama key; offer (do not run) the history-purge commands (checkpoint c).
3. Fix problems 3, 4, 5, 7 and 11. Thread `userId` through `ScraperManager` to `Job` and `ScraperRun` (add `userId` to `ScraperRun`; for global cron runs use a configured owner user id, not a null).
4. Replace `sync({ alter: true })` with a small, idempotent SQL migration runner (`src/migrations/*.sql` + a `schema_migrations` table). Keep `sync()` only for creating missing tables.
5. Add `src/services/llm.js`: one `generateJSON(prompt, schema)` and one `generateText(prompt)` function with provider chosen by `LLM_PROVIDER` (`gemini` default, `ollama` optional). Validate JSON output, retry once on invalid JSON, strip markdown fences. Make `resumeService`, `resumeSelectorService` and `atsAnalyzerService` use it. Leave `interviewAIService` as is.

### Phase 2: UAE / Gulf data model and scrapers
**Job model additions** (via migration): `country`, `emirate` (Dubai, Abu Dhabi, Sharjah, Ajman, Ras Al Khaimah, Fujairah, Umm Al Quwain), `city`, `category` (`IT` | `NON_IT` | `UNKNOWN`), `subCategory`, `employmentType`, `salaryMin`, `salaryMax`, `salaryCurrency` (default AED), `experienceMin`, `experienceMax`, `visaInfo`, `contactEmail`, `applyUrl`, `applyMethod` (`email` | `portal` | `unknown`), `descriptionHash`, `postedAtDate`, `scamRisk` (`low`|`medium`|`high`), `scamReasons`, `matchScore`, `matchReason`, `analyzedAt`.
**UserProfile additions:** `targetCountries`, `targetRoleGroups`, `visaStatus`, `noticePeriod`, `expectedSalary`, `linkedinUrl`, `portfolioUrl`.

**Scrapers.** Build or repair, in this priority order, and verify each one live in a real browser before writing selectors:
1. Bayt (UAE), 2. GulfTalent, 3. NaukriGulf (UAE), 4. Indeed UAE, 5. Dubizzle Jobs, 6. Monster Gulf, 7. Laimoon, 8. Akhtaboot, 9. LinkedIn public guest listings (UAE only, low volume), 10. Glassdoor UAE if reachable.
Technical requirements:
- Prefer, in this order: embedded `JobPosting` JSON-LD, embedded app JSON (e.g. `__NEXT_DATA__`), JSON endpoints visible in the network tab, then CSS selectors as the last option. Put selectors in one object per scraper so they are easy to fix.
- Paginate (configurable `MAX_PAGES`, default 3), then open each new job's detail page (concurrency 2, random 1-3 s delay) to fill `description`, salary, experience, apply link and contact email. Skip detail fetch for URLs already in DB.
- Reuse one browser per run instead of one per scraper. Retry with backoff (max 2). On block or captcha, stop that source, record `degraded` and the reason in `ScraperRun` (add `jobsFound`, `jobsNew`, `errorText`, `durationMs`).
- Normalize: location to country/emirate/city, salary to AED min/max/month, experience to min/max years, dedupe by `jobLink` and by hash of (title + company + emirate).
- Seed search terms live in `src/config/searchTerms.js` (user-editable). Start with IT: Full Stack Developer, Node.js Developer, React Developer, Web Developer, Software Engineer. Non-IT: Export Sales, Sales Executive, Merchandiser, Procurement Officer, Business Development, E-commerce Executive.
- Report per source: jobs parsed, % with description, % with salary, % with contact email.

### Phase 3: IT / Non-IT classification and job analysis
- `src/config/taxonomy.js`: keyword and title rules for IT (backend, frontend, full stack, DevOps, data, QA, security, mobile, IT support) and Non-IT groups (sales, marketing, procurement/supply chain, textile/export/merchandising, finance/accounts, HR, admin, hospitality, logistics, engineering-non-software, other). Score by rules first. Only call the LLM for `UNKNOWN` titles, and cache by title.
- `src/services/jobAnalysisService.js`: for each new job with a description, call the LLM once with strict JSON output: required skills, nice-to-have, seniority, visa/relocation hints, `matchScore` 0-100 against the user's profile and base resumes, matched and missing skills, red flags, scam assessment.
- Scam heuristics (rules plus LLM): asks for money or fees, WhatsApp-only contact, free-mail address claiming to be a big company, "visa processing fee", vague company, unrealistic salary. Store `scamRisk` and reasons. High risk jobs are never emailed.
- Analyze only new or changed jobs, cap per run (`MAX_ANALYSIS_PER_RUN`), and log token use.

### Phase 4: Tailored resume and cover letter
- Replace the free-form HTML generation in `resumeService.js` with: LLM returns **structured JSON** (summary, ordered skills, experience bullets, projects, education) that is rendered by a fixed, ATS-safe HTML template (single column, no tables/graphics, standard headings), then PDF via Playwright. HTML-escape everything.
- **Truthfulness is a hard rule.** The LLM may reorder, reword, emphasize and drop content from the user's profile and uploaded resume text. It may NOT add employers, job titles, dates, degrees, certifications, tools, numbers or achievements that are not in the source. After generation, run a second check that extracts every company, tool, number and credential from the output and verifies each exists in the source; if any does not, regenerate once, then fail with a clear error instead of shipping it.
- Start from the best base resume (`selectBestResume`). Add job-specific keyword coverage (report which job keywords are covered and which are not covered because the user truly lacks them).
- Also produce a short cover letter (plain text, 150-200 words) and an email subject.
- Save under `data/generated/<userId>/<jobId>/` (git-ignored). File names like `Firstname_Lastname_<Role>_<Company>.pdf`. Record paths in a new `applications` table.

### Phase 5: Email application from the user's mailbox
New `applications` table: `id, userId, jobId, toEmail, subject, body, attachmentPath, status (draft|approved|sent|failed|skipped), approvedAt, sentAt, messageId, error`.
- New `src/notifications/applicationMailer.js` using nodemailer with the user's Gmail (SMTP app password or OAuth2; requires `SMTP_USER`, `SMTP_PASS`). Plain-text body plus one PDF attachment (under 2 MB), correct `From` name and `Reply-To`.
- **Default flow:** generate draft, user reviews in dashboard, clicks Send. Endpoints: `POST /api/jobs/:id/prepare-application`, `GET /api/applications`, `POST /api/applications/:id/approve-and-send`, `POST /api/applications/:id/skip`.
- **Only email an address that appears in the job posting itself** (`contactEmail`). Never guess or generate email addresses. Jobs with no email get `applyMethod = portal`: show the apply link, the CV download and a copy-ready cover letter. Do not automate portal forms.
- `AUTO_SEND` env flag, default `false`. If enabled (checkpoint a): only when `scamRisk = low`, `matchScore >= AUTO_SEND_MIN_SCORE` (default 70), under `DAILY_SEND_CAP` (default 15), 60-120 s random delay between mails, max one mail per company per 7 days, never the same job twice. `DRY_RUN=true` logs what would be sent without sending.
- Fix problem 8: rename `AutoApplier` to a `prepareApplication` flow and never set `status = 'applied'` unless an email was actually sent or the user marks it applied manually.
- Handle SMTP errors and bounces by setting `failed` with the reason. Escape all HTML in emails.

### Phase 6: Dashboard
Keep the existing React + Tailwind + framer-motion + Clerk setup.
- `AdvancedFilters.jsx`: add UAE and GCC to `LOCATION_DATA` (UAE with the seven emirates, plus Saudi Arabia, Qatar, Kuwait, Oman, Bahrain). Add **IT / Non-IT / All** tabs, sub-category chips, salary (AED) range, experience range, visa tag, "has contact email", "hide high scam risk", and make `matchScore` actually filter through the API (remove or wire the dead `autoApply` / `visaSponsorship` toggles).
- Backend `GET /api/jobs` gets matching query params; keep pagination.
- Job table and detail drawer: show category, match score with matched/missing skills, scam badge, salary in AED, apply method. Buttons: **Prepare CV** (shows PDF preview, cover letter, keyword coverage) and **Review and Send** (shows exact email and attachment before sending).
- New **Applications** page: status tracker (draft, sent, failed, replied/interview/rejected set manually).

### Phase 7: Scheduler and digest
- Cron runs in `Asia/Dubai` (configurable `TZ_NAME`). Per-user schedules pass `schedule.userId` through the whole pipeline.
- Daily pipeline: scrape, dedupe, classify, analyze, auto-prepare drafts for jobs with `matchScore >= threshold`, then send **one digest** email to the user with top IT and top Non-IT matches (title, company, emirate, AED salary, match score, link). Telegram notifier stays optional.

## 4. ACCEPTANCE CHECKLIST (report each with evidence)

- [ ] No secrets in code or tracked files; `.env.example` exists; app refuses to start without required vars.
- [ ] Jobs are saved with the correct `userId`; `/stats` and `/suggestions` work.
- [ ] At least 3 Gulf sources return real jobs with descriptions in a live run; per-source stats table provided.
- [ ] Every saved job has `category`; dashboard IT / Non-IT filter works end to end.
- [ ] A generated resume contains zero facts that are not in the user's source data (show the verification output for 3 sample jobs).
- [ ] A test email (DRY_RUN off, sent to the user's own address) arrives with the PDF attached.
- [ ] `AUTO_SEND=false` verified to block sending without approval; daily cap and per-company limit covered by tests.
- [ ] `npm test` passes; fixtures present for each scraper.
- [ ] Final summary: what works, what is degraded, what is unverified.

## 5. DO NOT

- Do not scrape behind logins, solve captchas, rotate proxies or spoof identities to evade blocks.
- Do not invent or guess employer email addresses, and do not email anyone who did not publish a contact address in the posting.
- Do not fabricate resume content, and do not mark jobs as applied without a real send or a manual user action.
- Do not delete user data, uploaded resumes or existing DB tables.
