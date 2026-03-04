const { chromium } = require('playwright-extra');
const stealth = require('puppeteer-extra-plugin-stealth')();
const { ScraperRun } = require('../models');
const config = require('../config/env');

chromium.use(stealth);

/**
 * BaseScraper — Abstract scraper class.
 * All platform scrapers extend this and implement `extractJobs(page, keyword, location)`.
 */
class BaseScraper {
    constructor(platformName) {
        this.platformName = platformName;
        this.browser = null;
        this.page = null;
    }

    /**
     * Override in subclass — Extract jobs from the page.
     * @returns {Array<{title, company, location, link, salary?, experienceLevel?, description?, postedAt?}>}
     */
    async extractJobs(page, keyword, location) {
        throw new Error('extractJobs() must be implemented by subclass');
    }

    /**
     * Build the search URL for the platform.
     * @returns {string}
     */
    buildUrl(keyword, location) {
        throw new Error('buildUrl() must be implemented by subclass');
    }

    /**
     * Run the scraper end-to-end.
     */
    async scrape(keyword, location) {
        const run = await ScraperRun.create({
            platform: this.platformName,
            keyword,
            location,
            status: 'running',
        });

        try {
            this.browser = await chromium.launch({
                headless: config.scraper.headless,
            });
            this.page = await this.browser.newPage();

            // Set a realistic viewport & user agent
            await this.page.setViewportSize({ width: 1366, height: 768 });

            const url = this.buildUrl(keyword, location);
            console.log(`🔍 [${this.platformName}] Scraping: ${url}`);
            await this.page.goto(url, { waitUntil: 'domcontentloaded', timeout: 30000 });

            // Platform-specific wait
            await this.page.waitForTimeout(this.getWaitTime());

            const jobs = await this.extractJobs(this.page, keyword, location);

            // Tag each job with the platform + auto-extract email from description
            const taggedJobs = jobs.map((job) => ({
                ...job,
                source: this.platformName,
                email: job.email || this.extractEmail(job.description) || null,
            }));

            await run.update({
                status: 'success',
            });

            console.log(`✅ [${this.platformName}] Found ${taggedJobs.length} jobs`);
            return taggedJobs;
        } catch (error) {
            console.error(`❌ [${this.platformName}] Error:`, error.message);
            await run.update({
                status: 'failed',
            });
            return [];
        } finally {
            if (this.browser) await this.browser.close();
        }
    }

    /**
     * Extract the first email address found in a block of text.
     * Scrapers can call this on job description text to find HR/company emails.
     * @param {string} text - raw text to search (e.g. job description HTML or innerText)
     * @returns {string|null} the email address or null
     */
    extractEmail(text) {
        if (!text) return null;
        const match = text.match(/[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/);
        return match ? match[0] : null;
    }

    /** Override to customize wait time after page load (ms) */
    getWaitTime() {
        return 3000;
    }
}

module.exports = BaseScraper;
