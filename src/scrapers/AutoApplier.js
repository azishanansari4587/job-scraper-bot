const path = require('path');
const { chromium } = require('playwright-extra');
const stealth = require('puppeteer-extra-plugin-stealth')();
chromium.use(stealth);
const { generateResumeForJob } = require('../api/services/resumeService');
const { selectBestResume } = require('../api/services/resumeSelectorService');

/**
 * Service to handle automating job applications
 */
class AutoApplier {
    constructor() {
        this.browser = null;
        this.context = null;
    }

    async init() {
        if (!this.browser) {
            this.browser = await chromium.launch({
                headless: false, // Set to true in prod, false to debug
                args: ['--no-sandbox', '--disable-setuid-sandbox']
            });
            this.context = await this.browser.newContext({
                viewport: { width: 1280, height: 720 },
                userAgent: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36'
            });
        }
    }

    async close() {
        if (this.context) await this.context.close();
        if (this.browser) await this.browser.close();
        this.context = null;
        this.browser = null;
    }

    /**
     * Applies to a job. Specific logic depends on the platform.
     * @param {Object} job - Job to apply to
     * @param {Object} profile - User profile data
     */
    async apply(job, profile) {
        try {
            console.log(`🚀 Starting auto-apply for job: ${job.title} at ${job.company}`);

            // 1. Ask AI to select the best static resume
            console.log(`🤖 Asking AI to select the best parsed resume for the job...`);
            const aiSelection = await selectBestResume(job.description);
            let resumePath = null;

            if (aiSelection.selectedResumeId) {
                const { Resume } = require('../models');
                const selectedStaticResume = await Resume.findByPk(aiSelection.selectedResumeId);
                if (selectedStaticResume) {
                    resumePath = require('path').join(__dirname, '../../data/uploads', selectedStaticResume.filename);
                    console.log(`🎯 AI Selected Static Resume: ${selectedStaticResume.originalName}`);
                }
            }

            // 2. Fallback to Dynamic Generation if no static resume was picked
            if (!resumePath) {
                console.log(`⚠️ ${aiSelection.reason}`);
                console.log(`📝 Falling back to generating a highly tailored dynamic resume...`);
                resumePath = await generateResumeForJob(profile, job);
                console.log(`✅ Dynamic Resume generated at: ${resumePath}`);
            }

            // 2. Initialize browser session
            await this.init();
            const page = await this.context.newPage();

            // 3. Navigate to job URL
            console.log(`🌐 Navigating to job listing: ${job.jobLink}`);
            await page.goto(job.jobLink, { waitUntil: 'domcontentloaded' });

            // 4. Platform-specific application logic
            // Note: This is highly specific per platform (LinkedIn, Indeed, etc.)
            // We have a generic placeholder flow below that mimics clicking an apply button and uploading.

            console.log(`🔍 Attempting to find apply button...`);
            // Wait for typical apply buttons. Using generic selectors for illustration.
            // In a real application, you'd have switch (job.platform) and specific selectors.
            /* 
               const applyButtonSelector = job.platform === 'LinkedIn' 
                    ? '.jobs-apply-button' 
                    : '.indeed-apply-button'; 
            */

            // DUMMY DELAY to simulate finding the form.
            await page.waitForTimeout(3000);

            // IF FORM IS FOUND:
            // await page.locator('input[type="file"]').setInputFiles(resumePath);
            // await page.locator('button[type="submit"]').click();

            console.log(`✅ Auto-apply flow completed successfully for: ${job.title}`);

            await page.close();
            return {
                success: true,
                message: 'Auto-apply successful (simulated)',
                resumeUsed: resumePath
            };

        } catch (error) {
            console.error(`❌ Auto-apply failed for job ${job.id}:`, error);
            return {
                success: false,
                error: error.message
            };
        }
    }
}

module.exports = new AutoApplier();
