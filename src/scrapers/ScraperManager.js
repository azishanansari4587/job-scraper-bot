const { chromium } = require('playwright-extra');
const stealth = require('puppeteer-extra-plugin-stealth')();
const { Job } = require('../models');
const config = require('../config/env');
const {
    normalizeLocation,
    normalizeSalary,
    normalizeExperience,
    computeDedupeHash,
    computeDescriptionHash,
    parsePostedDate,
    extractEmailsFromText,
    extractVisaTag,
    extractWalkIn,
    detectRecruitmentAgency,
} = require('../utils/normalizers');
const { classifyJob, classifyFresherFit } = require('../config/taxonomy');
const { evaluateScamRules } = require('../services/jobAnalysisService');

const BaytScraper = require('./BaytScraper');
const GulfTalentScraper = require('./GulfTalentScraper');
const NaukriGulfScraper = require('./NaukriGulfScraper');
const GulfJobFairScraper = require('./GulfJobFairScraper');
const IndeedScraper = require('./IndeedScraper');
const DubizzleScraper = require('./DubizzleScraper');
const MonsterGulfScraper = require('./MonsterGulfScraper');
const LaimoonScraper = require('./LaimoonScraper');
const AkhtabootScraper = require('./AkhtabootScraper');
const LinkedInScraper = require('./LinkedInScraper');
const GlassdoorScraper = require('./GlassdoorScraper');
const CustomScraper = require('./CustomScraper');

chromium.use(stealth);

/**
 * ScraperManager — Orchestrates UAE/Gulf scrapers in priority order with shared browser reuse,
 * location/salary/experience normalization, deduplication, and per-source telemetry.
 */
class ScraperManager {
    constructor() {
        this.scrapers = [
            new BaytScraper(),
            new GulfTalentScraper(),
            new NaukriGulfScraper(),
            new GulfJobFairScraper(),
            new IndeedScraper(),
            new DubizzleScraper(),
            new MonsterGulfScraper(),
            new LaimoonScraper(),
            new AkhtabootScraper(),
            new LinkedInScraper(),
            new GlassdoorScraper(),
        ];
    }

    async loadExistingKeys(userId) {
        const rows = await Job.findAll({
            where: userId ? { userId } : {},
            attributes: ['jobLink', 'dedupeHash'],
        }).catch(() => []);

        return {
            existingLinks: new Set(rows.map((r) => r.jobLink).filter(Boolean)),
            existingHashes: new Set(rows.map((r) => r.dedupeHash).filter(Boolean)),
        };
    }

    computeStatsForSource(platform, status, parsedJobs, savedJobs, durationMs, errorText) {
        const count = parsedJobs.length;
        const pct = (n) => (count > 0 ? Math.round((n / count) * 100) : 0);
        return {
            platform,
            status,
            jobsFound: count,
            jobsNew: savedJobs.length,
            pctWithDescription: pct(parsedJobs.filter((j) => Boolean(j.description)).length),
            pctWithSalary: pct(parsedJobs.filter((j) => Boolean(j.salary)).length),
            pctWithEmail: pct(parsedJobs.filter((j) => Boolean(j.contactEmail || j.email)).length),
            durationMs,
            errorText: errorText || null,
        };
    }

    async runAll(keyword, location, userId = config.scheduler.ownerUserId, options = {}) {
        console.log(`\n🚀 Starting UAE/Gulf scrape for "${keyword}" in "${location}"...\n`);
        const { existingLinks, existingHashes } = await this.loadExistingKeys(userId);
        const savedAll = [];
        const sourceStats = [];

        const browser = await chromium.launch({
            headless: config.scraper.headless,
            args: ['--no-sandbox', '--disable-setuid-sandbox'],
        });

        try {
            const targetScrapers = options.platforms
                ? this.scrapers.filter((s) => options.platforms.map((p) => p.toLowerCase()).includes(s.platformName.toLowerCase()))
                : this.scrapers;

            for (const scraper of targetScrapers) {
                const start = Date.now();
                try {
                    const outcome = await scraper.scrape(keyword, location, userId, {
                        browser,
                        existingLinks,
                        maxPages: options.maxPages,
                        maxDetailJobs: options.maxDetailJobs,
                    });

                    const parsed = Array.isArray(outcome) ? outcome : (outcome?.jobs || []);
                    const status = outcome?.status || 'success';
                    const errorText = outcome?.errorText || null;

                    const saved = await this.saveJobs(parsed, userId, { existingLinks, existingHashes });
                    if (outcome?.run) {
                        await outcome.run.update({ jobsNew: saved.length }).catch(() => {});
                    }
                    savedAll.push(...saved);

                    sourceStats.push(
                        this.computeStatsForSource(scraper.platformName, status, parsed, saved, Date.now() - start, errorText)
                    );
                } catch (err) {
                    console.error(`💥 [${scraper.platformName}] Unexpected error:`, err.message);
                    sourceStats.push(
                        this.computeStatsForSource(scraper.platformName, 'failed', [], [], Date.now() - start, err.message)
                    );
                }
            }
        } finally {
            await browser.close().catch(() => {});
        }

        console.log(`\n📊 Total new jobs saved: ${savedAll.length}\n`);
        if (options.returnReport) {
            return { savedJobs: savedAll, sourceStats };
        }
        return savedAll;
    }

    async runSingle(platformName, keyword, location, userId = config.scheduler.ownerUserId, options = {}) {
        const scraper = this.scrapers.find(
            (s) => s.platformName.toLowerCase() === platformName.toLowerCase()
        );
        if (!scraper) {
            throw new Error(`Scraper "${platformName}" not found. Available: ${this.scrapers.map((s) => s.platformName).join(', ')}`);
        }

        const { existingLinks, existingHashes } = await this.loadExistingKeys(userId);
        const start = Date.now();
        const outcome = await scraper.scrape(keyword, location, userId, {
            existingLinks,
            maxPages: options.maxPages,
            maxDetailJobs: options.maxDetailJobs,
        });

        const parsed = Array.isArray(outcome) ? outcome : (outcome?.jobs || []);
        const saved = await this.saveJobs(parsed, userId, { existingLinks, existingHashes });
        if (outcome?.run) {
            await outcome.run.update({ jobsNew: saved.length }).catch(() => {});
        }

        if (options.returnReport) {
            return {
                savedJobs: saved,
                sourceStats: [
                    this.computeStatsForSource(scraper.platformName, outcome?.status || 'success', parsed, saved, Date.now() - start, outcome?.errorText),
                ],
            };
        }
        return saved;
    }

    async runCustom(url, userId = config.scheduler.ownerUserId) {
        console.log(`\n🚀 Starting custom scrape for URL: "${url}"...\n`);
        const scraper = new CustomScraper();
        const jobs = await scraper.scrapeUrl(url, userId);
        return await this.saveJobs(jobs, userId);
    }

    async saveJobs(jobs, userId = config.scheduler.ownerUserId, keyCache = null) {
        const saved = [];
        const existingHashes = keyCache?.existingHashes || new Set();
        const existingLinks = keyCache?.existingLinks || new Set();

        for (const job of jobs) {
            if (!job?.title || !job?.link) continue;
            if (existingLinks.has(job.link)) continue;

            const locNorm = normalizeLocation(job.location);
            const salNorm = normalizeSalary(job.salary || job.salaryRange);
            const expNorm = normalizeExperience(job.experienceLevel);
            const dedupeHash = computeDedupeHash(job.title, job.company, locNorm.emirate || locNorm.city || job.location);
            if (existingHashes.has(dedupeHash)) continue;

            const description = job.description || null;
            const descriptionHash = computeDescriptionHash(description);
            const descEmails = extractEmailsFromText(description || '');
            const contactEmail = job.contactEmail || job.email || descEmails[0] || null;
            const applyUrl = job.applyUrl || job.link;
            const applyMethod = contactEmail ? 'email' : (applyUrl ? 'portal' : 'unknown');

            const useLlm = Boolean(config.gemini.apiKey || config.ollama.apiKey);
            const classified = job.category && job.category !== 'UNKNOWN'
                ? { category: job.category, subCategory: job.subCategory || 'OTHER' }
                : await classifyJob({ title: job.title, description }, { useLlm });

            const fitRes = await classifyFresherFit(
                { title: job.title, description, experienceMin: expNorm.experienceMin, experienceMax: expNorm.experienceMax },
                { useLlm }
            );
            const visaTag = extractVisaTag(`${job.visaInfo || ''}\n${description || ''}`);
            const walkInInfo = extractWalkIn(job.title, description);
            const isAgency = detectRecruitmentAgency(job.company, description);

            const scamEval = evaluateScamRules({
                title: job.title,
                company: job.company,
                description,
                contactEmail,
                applyUrl,
                salaryMax: salNorm.salaryMax,
            });

            try {
                const [record, created] = await Job.findOrCreate({
                    where: { jobLink: job.link },
                    defaults: {
                        userId,
                        title: String(job.title).slice(0, 255),
                        company: (job.company || 'Unknown').slice(0, 255),
                        location: (job.location || 'Dubai, UAE').slice(0, 255),
                        country: locNorm.country,
                        emirate: locNorm.emirate,
                        city: locNorm.city,
                        category: classified.category || 'UNKNOWN',
                        subCategory: classified.subCategory || 'OTHER',
                        fitLevel: fitRes.fitLevel,
                        employmentType: job.employmentType ? String(job.employmentType).slice(0, 50) : null,
                        platform: job.source || 'Bayt',
                        jobLink: job.link.slice(0, 500),
                        salaryRange: salNorm.salaryRange ? salNorm.salaryRange.slice(0, 100) : null,
                        salaryMin: salNorm.salaryMin,
                        salaryMax: salNorm.salaryMax,
                        salaryCurrency: salNorm.salaryCurrency,
                        experienceMin: expNorm.experienceMin,
                        experienceMax: expNorm.experienceMax,
                        visaInfo: visaTag,
                        walkIn: walkInInfo.walkIn,
                        walkInDetails: walkInInfo.walkInDetails,
                        isAgency,
                        description,
                        postedAt: job.postedAt ? String(job.postedAt).slice(0, 100) : null,
                        postedAtDate: parsePostedDate(job.postedAt),
                        email: contactEmail,
                        contactEmail,
                        applyUrl: applyUrl ? String(applyUrl).slice(0, 500) : null,
                        applyMethod,
                        descriptionHash,
                        dedupeHash,
                        scamRisk: scamEval.scamRisk,
                        scamReasons: scamEval.scamReasons.length ? JSON.stringify(scamEval.scamReasons) : null,
                    },
                });
                if (created) {
                    saved.push(record);
                    existingLinks.add(job.link);
                    existingHashes.add(dedupeHash);
                }
            } catch (err) {
                if (!err.message.includes('Unique') && !err.message.includes('unique')) {
                    console.error(`⚠️ Error saving job: ${err.message}`);
                }
            }
        }
        return saved;
    }

    getPlatforms() {
        return this.scrapers.map((s) => s.platformName);
    }
}

module.exports = ScraperManager;
