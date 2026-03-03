const BaseScraper = require('./BaseScraper');

class OttaScraper extends BaseScraper {
    constructor() {
        super('Otta');
    }

    buildUrl(keyword, location) {
        const params = new URLSearchParams();
        if (keyword) params.set('query', keyword);
        if (location && location.toLowerCase() !== 'remote') {
            params.set('location', location);
        }
        return `https://app.otta.com/jobs?${params.toString()}`;
    }

    getWaitTime() {
        return 6000; // SPA, needs time to render
    }

    async extractJobs(page) {
        // Scroll to load more jobs
        for (let i = 0; i < 4; i++) {
            await page.evaluate(() => window.scrollBy(0, 700));
            await page.waitForTimeout(1200);
        }

        return await page.evaluate(() => {
            const results = [];
            const cards = document.querySelectorAll(
                '[class*="JobCard"], [class*="job-card"], [data-testid="job-card"], a[href*="/jobs/"]'
            );

            cards.forEach((card) => {
                const titleEl = card.querySelector(
                    'h3, [class*="title"], [class*="Title"], [class*="jobTitle"]'
                );
                const title = titleEl?.innerText.trim();

                const linkEl = card.tagName === 'A' ? card : card.querySelector('a[href*="/jobs/"]');
                const link = linkEl?.href;

                const company = card.querySelector(
                    '[class*="company"], [class*="Company"], [class*="employer"]'
                )?.innerText.trim();

                const loc = card.querySelector(
                    '[class*="location"], [class*="Location"]'
                )?.innerText.trim();

                const salary = card.querySelector(
                    '[class*="salary"], [class*="Salary"], [class*="compensation"]'
                )?.innerText.trim() || null;

                if (title && link) {
                    results.push({
                        title,
                        company,
                        location: loc || 'Remote',
                        link: link.startsWith('http') ? link : 'https://app.otta.com' + link,
                        salary,
                    });
                }
            });
            return results;
        });
    }
}

module.exports = OttaScraper;
