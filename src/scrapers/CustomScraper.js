const { chromium } = require('playwright-extra');
const stealth = require('puppeteer-extra-plugin-stealth')();
const { ScraperRun } = require('../models');
const config = require('../config/env');

chromium.use(stealth);

/**
 * CustomScraper — Scrape jobs from any arbitrary URL.
 * Uses heuristic selectors to find links that look like job postings.
 */
class CustomScraper {
    constructor() {
        this.platformName = 'Custom';
    }

    /**
     * Run the scraper end-to-end on a custom URL.
     */
    async scrapeUrl(customUrl, userId = null) {
        // Create a run log
        const run = await ScraperRun.create({
            userId,
            platform: 'Custom',
            keyword: customUrl,
            location: 'Any',
            status: 'running',
        });

        let browser = null;
        try {
            browser = await chromium.launch({
                headless: true, // Force headless for untrusted generic custom URLs
            });
            const page = await browser.newPage();

            // Set realistic viewport
            await page.setViewportSize({ width: 1366, height: 768 });

            console.log(`🔍 [Custom] Scraping URL: ${customUrl}`);

            // Go to the URL
            const response = await page.goto(customUrl, { waitUntil: 'domcontentloaded', timeout: 30000 });

            // Wait for potential client-side rendering
            await page.waitForTimeout(5000);

            // Extract using heuristics (look for common job-related classes and hrefs)
            const jobs = await page.evaluate((url) => {
                const results = [];
                const origin = new URL(url).origin;

                // Get all links
                const links = Array.from(document.querySelectorAll('a'));

                // Heuristic: Filter links that might be jobs
                const jobLinks = links.filter(a => {
                    const text = a.innerText.toLowerCase();
                    const href = a.href.toLowerCase();
                    const className = a.className.toLowerCase();

                    // Look for job-related text or URLs
                    const isJobText = /(engineer|developer|designer|manager|specialist|analyst|associate|director|vp|head)\b/i.test(text) || text.includes('job') || text.includes('role');
                    const isJobHref = href.includes('/job') || href.includes('/careers/') || href.includes('position');

                    // Exclude navigation/footer links
                    const isNav = className.includes('nav') || className.includes('menu') || className.includes('footer');

                    return (isJobText || isJobHref) && !isNav && a.href && a.innerText.trim().length > 5;
                });

                // Deduplicate by URL
                const seenUrls = new Set();

                for (const link of jobLinks) {
                    let absoluteLink = link.href;
                    if (absoluteLink.startsWith('/')) {
                        absoluteLink = origin + absoluteLink;
                    }

                    if (!seenUrls.has(absoluteLink)) {
                        seenUrls.add(absoluteLink);

                        // Try to find the company name nearby (heuristics)
                        let company = new URL(url).hostname.replace('www.', '').split('.')[0];
                        company = company.charAt(0).toUpperCase() + company.slice(1);

                        results.push({
                            title: link.innerText.trim().replace(/\n/g, ' - ').substring(0, 200),
                            company: company,
                            location: 'Check Job Details',
                            link: absoluteLink,
                            source: 'Custom',
                        });
                    }
                }

                return results;
            }, customUrl);

            await run.update({
                status: 'success',
            });

            console.log(`✅ [Custom] Found ${jobs.length} potential jobs on ${customUrl}`);
            return jobs;

        } catch (error) {
            console.error(`❌ [Custom] Error scraping ${customUrl}:`, error.message);
            await run.update({
                status: 'failed',
            });
            return [];
        } finally {
            if (browser) await browser.close();
        }
    }
}

module.exports = CustomScraper;
