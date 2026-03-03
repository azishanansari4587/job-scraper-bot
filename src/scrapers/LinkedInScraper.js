const BaseScraper = require('./BaseScraper');

class LinkedInScraper extends BaseScraper {
    constructor() {
        super('LinkedIn');
    }

    buildUrl(keyword, location) {
        return `https://www.linkedin.com/jobs/search?keywords=${encodeURIComponent(keyword)}&location=${encodeURIComponent(location)}`;
    }

    async extractJobs(page) {
        // Scroll to load more cards
        for (let i = 0; i < 3; i++) {
            await page.evaluate(() => window.scrollBy(0, 800));
            await page.waitForTimeout(1000);
        }

        return await page.evaluate(() => {
            const results = [];
            document.querySelectorAll('.base-card').forEach((card) => {
                const title = card.querySelector('.base-search-card__title')?.innerText.trim();
                const company = card.querySelector('.base-search-card__subtitle')?.innerText.trim();
                const link = card.querySelector('a.base-card__full-link')?.href;
                const loc = card.querySelector('.job-search-card__location')?.innerText.trim();
                const salary = card.querySelector('.job-search-card__salary-info')?.innerText.trim() || null;
                const postedAt = card.querySelector('time')?.getAttribute('datetime') || null;

                if (title && link) {
                    results.push({
                        title,
                        company,
                        link,
                        location: loc || 'Remote',
                        salary,
                        postedAt,
                    });
                }
            });
            return results;
        });
    }
}

module.exports = LinkedInScraper;
