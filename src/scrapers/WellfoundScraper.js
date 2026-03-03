const BaseScraper = require('./BaseScraper');

class WellfoundScraper extends BaseScraper {
    constructor() {
        super('Wellfound');
    }

    buildUrl(keyword, location) {
        // Wellfound (AngelList) job search
        const params = new URLSearchParams();
        if (keyword) params.set('query', keyword);
        if (location && location.toLowerCase() !== 'remote') {
            params.set('location', location);
        }
        return `https://wellfound.com/jobs?${params.toString()}`;
    }

    getWaitTime() {
        return 5000; // SPA needs time to render
    }

    async extractJobs(page) {
        // Scroll to trigger lazy loading
        for (let i = 0; i < 4; i++) {
            await page.evaluate(() => window.scrollBy(0, 800));
            await page.waitForTimeout(1200);
        }

        return await page.evaluate(() => {
            const results = [];

            // Wellfound uses React, so we look for common patterns in their job cards
            const cards = document.querySelectorAll(
                '[class*="JobListing"], [class*="job-listing"], [data-test="StartupResult"], .styles_result__rPRNG, [class*="styles_component"]'
            );

            cards.forEach((card) => {
                const titleEl = card.querySelector(
                    '[class*="jobTitle"] a, [class*="title"] a, h2 a, a[href*="/jobs/"]'
                );
                const title = titleEl?.innerText.trim();
                const link = titleEl?.href;

                const company = card.querySelector(
                    '[class*="company"] a, [class*="startup-link"], h3 a'
                )?.innerText.trim();

                const loc = card.querySelector(
                    '[class*="location"], [class*="Location"]'
                )?.innerText.trim();

                const salary = card.querySelector(
                    '[class*="salary"], [class*="compensation"]'
                )?.innerText.trim() || null;

                const experience = card.querySelector(
                    '[class*="experience"], [class*="seniority"]'
                )?.innerText.trim() || null;

                if (title && link) {
                    results.push({
                        title,
                        company,
                        location: loc || 'Remote',
                        link: link.startsWith('http') ? link : 'https://wellfound.com' + link,
                        salary,
                        experienceLevel: experience,
                    });
                }
            });
            return results;
        });
    }
}

module.exports = WellfoundScraper;
