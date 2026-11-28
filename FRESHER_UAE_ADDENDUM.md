# ADDENDUM TO MASTER PROMPT: Fresher-focused UAE job hunt

This overrides the matching parts of `MASTER_PROMPT_UAE_JOB_BOT.md` from Phase 2 onward. Phases 0 and 1 are done. Same working rules apply (evidence for every claim, no bypassing blocks, no invented facts, no guessed email addresses, approval queue before sending).

## Who this is for
One user, a **fresher (0-2 years)**, applying in the **UAE**. The tool exists to get him interviews, so every feature should answer: "does this help him apply sooner, to better-fitting jobs, with a stronger application?"

## Target role groups (editable in `src/config/searchTerms.js`)
- **IT_SUPPORT:** IT Support, IT Helpdesk, Service Desk, Desktop Support, Technical Support Engineer, IT Technician, Junior Network Support, IT Support Trainee.
- **WEB:** Junior Web Developer, Frontend Developer (React), Node.js / Full Stack (junior), WordPress Developer, Graduate / Trainee Software Engineer.
- **NON_IT:** Sales Executive, Business Development, Customer Service, Admin / Coordinator, Procurement / Merchandiser, Export Sales, E-commerce Executive.
Classification: `category` = IT or NON_IT, `subCategory` = one of the groups above (or `OTHER`).

## Fresher fit (new, central to scoring)
- Add `fitLevel`: `FRESHER_FRIENDLY` | `JUNIOR` | `EXPERIENCED`. Rules first: positive for fresher, graduate, trainee, entry level, junior, "0-1 / 0-2 years", "no experience required"; negative for senior, lead, manager, head, "3+ / 5+ years". LLM only for unclear cases.
- Dashboard default view: IT + Non-IT, `FRESHER_FRIENDLY` + `JUNIOR`, newest first. Experienced jobs hidden unless the user turns them on.
- `matchScore` = weighted: role-group fit 30, skills overlap 30, fresher fit 25, visa fit 10, posting freshness 5. Store the breakdown in `matchReason`.

## UAE specifics to extract
- `visaInfo` tag: `VISA_PROVIDED` | `UAE_RESIDENTS_ONLY` | `TRANSFERABLE_VISA` | `UNSPECIFIED`. `UserProfile.visaStatus` (in India / UAE visit visa / UAE residence visa) is asked once in the profile page; jobs that cannot fit his status rank lower, they are not hidden.
- `walkIn` (boolean) plus `walkInDetails` (date, time, venue) when the posting is a walk-in interview. Show these in a separate "Walk-ins" strip on the dashboard.
- `isAgency` (boolean) when the poster is a recruitment consultancy, shown as a badge.
- Salary in AED per month where stated; leave null when not stated, do not estimate.

## Profile completeness gate (before any CV generation)
The user's real material lives in `UserProfile` and uploaded resumes. Before Phase 4 generates anything:
1. Check the profile for: education, skills, projects (name, stack, what he built, link), internships/freelance work, certifications, languages, contact details.
2. Show the missing fields in the dashboard Profile page and **block CV generation** until education, skills and at least one project or work entry exist. Never fill gaps from the model's imagination.
3. Resume layout for freshers: Summary, Education, Skills, Projects, Experience/Freelance, Certifications. One page. Role-specific ordering: for IT support jobs lead with troubleshooting, hardware, networking, OS and ticketing skills **only if the profile contains them**; for web jobs lead with projects and stack.

## Skill-gap report (new, small)
After each scrape, aggregate the required skills across the user's target jobs (`jobAnalysisService` output). Page "Skill Gap": top 15 skills demanded for his target groups, which ones his profile has, which it lacks, and how many jobs mention each. This is computed from stored data only; no outside claims.

## Faster applying
- Scheduler (Asia/Dubai) runs the full pipeline every few hours (configurable). Jobs posted in the last 48 hours with `matchScore >= 65` are flagged "Apply today".
- Telegram or email alert for new "Apply today" jobs (reuse existing notifiers, one message per run, not per job).
- Drafts (CV, cover letter, email) are pre-generated for those jobs so he only reviews and sends. Keep the Phase 5 rules: approval queue, only addresses found in the posting, daily cap, per-company limit, `AUTO_SEND=false` default.
- Cover letter / email for freshers: 120-160 words, specific to the role, mentions one relevant project, no claims beyond the profile.

## Acceptance additions
- [ ] Live run shows `fitLevel`, `visaInfo`, `walkIn`, `isAgency` populated, with a count per source.
- [ ] Dashboard default view hides `EXPERIENCED` jobs; toggle works.
- [ ] CV generation refuses an empty or thin profile with a clear message.
- [ ] Skill Gap page renders from real scraped data.
- [ ] "Apply today" flag and alert fire on a test job (DRY_RUN).
