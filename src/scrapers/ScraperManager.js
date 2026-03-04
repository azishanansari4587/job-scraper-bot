const { Job } = require('../models');
const LinkedInScraper = require('./LinkedInScraper');
const IndeedScraper = require('./IndeedScraper');
const IntershalaScraper = require('./IntershalaScraper');
const WellfoundScraper = require('./WellfoundScraper');
const GlassdoorScraper = require('./GlassdoorScraper');
const OttaScraper = require('./OttaScraper');
const DiceScraper = require('./DiceScraper');
const BaytScraper = require('./BaytScraper');
const GulfTalentScraper = require('./GulfTalentScraper');
const NaukriGulfScraper = require('./NaukriGulfScraper');
const CustomScraper = require('./CustomScraper');

/**
 * ScraperManager — Orchestrates all registered scrapers.
 * Runs them, deduplicates results, and saves to DB via Sequelize.
 */
class ScraperManager {
    constructor() {
        this.scrapers = [
            new LinkedInScraper(),
            new IndeedScraper(),
            new IntershalaScraper(),
            new WellfoundScraper(),
            new GlassdoorScraper(),
            new OttaScraper(),
            new DiceScraper(),
            new BaytScraper(),
            new GulfTalentScraper(),
            new NaukriGulfScraper(),
        ];
    }

    /**
     * Run all scrapers for the given keyword and location.
     * @returns {Array<Job>} - All newly saved jobs
     */
    async runAll(keyword, location) {
        console.log(`\n🚀 Starting scrape for "${keyword}" in "${location}"...\n`);
        const allJobs = [];

        for (const scraper of this.scrapers) {
            try {
                const jobs = await scraper.scrape(keyword, location);
                allJobs.push(...jobs);
            } catch (err) {
                console.error(`💥 [${scraper.platformName}] Unexpected error:`, err.message);
            }
        }

        // Save to database, deduplicating by jobLink
        const savedJobs = await this.saveJobs(allJobs);
        console.log(`\n📊 Total: ${allJobs.length} scraped, ${savedJobs.length} new jobs saved.\n`);
        return savedJobs;
    }

    /**
     * Run a single platform scraper.
     */
    async runSingle(platformName, keyword, location) {
        const scraper = this.scrapers.find(
            (s) => s.platformName.toLowerCase() === platformName.toLowerCase()
        );
        if (!scraper) {
            throw new Error(`Scraper "${platformName}" not found. Available: ${this.scrapers.map((s) => s.platformName).join(', ')}`);
        }
        const jobs = await scraper.scrape(keyword, location);
        return await this.saveJobs(jobs);
    }

    /**
     * Run the custom URL scraper.
     */
    async runCustom(url) {
        console.log(`\n🚀 Starting custom scrape for URL: "${url}"...\n`);
        const scraper = new CustomScraper();
        const jobs = await scraper.scrapeUrl(url);
        return await this.saveJobs(jobs);
    }

    /**
     * Save jobs to DB, skipping duplicates.
     */
    async saveJobs(jobs) {
        const saved = [];
        for (const job of jobs) {
            try {
                const [record, created] = await Job.findOrCreate({
                    where: { jobLink: job.link },
                    defaults: {
                        title: job.title,
                        company: job.company || 'Unknown',
                        location: job.location || 'Remote',
                        jobLink: job.link,
                        platform: job.source,
                        salaryRange: job.salary || null,
                        description: job.description || null,
                        postedAt: job.postedAt || null,
                        email: job.email || null,
                    },
                });
                if (created) saved.push(record);
            } catch (err) {
                // Skip duplicates silently
                if (!err.message.includes('Unique')) {
                    console.error(`⚠️ Error saving job: ${err.message}`);
                }
            }
        }
        return saved;
    }

    /** Get list of available platform names */
    getPlatforms() {
        return this.scrapers.map((s) => s.platformName);
    }
}

module.exports = ScraperManager;
