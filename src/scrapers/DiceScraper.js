const BaseScraper = require('./BaseScraper');

class DiceScraper extends BaseScraper {
    constructor() {
        super('Dice');
    }

    buildUrl(keyword, location) {
        const params = new URLSearchParams();
        params.set('q', keyword);
        if (location && location.toLowerCase() !== 'remote') {
            params.set('location', location);
        }
        params.set('countryCode', 'US');
        params.set('radius', '30');
        params.set('radiusUnit', 'mi');
        params.set('page', '1');
        params.set('pageSize', '50');
        return `https://www.dice.com/jobs?${params.toString()}`;
    }

    getWaitTime() {
        return 5000;
    }

    async extractJobs(page) {
        // Scroll to load cards
        for (let i = 0; i < 3; i++) {
            await page.evaluate(() => window.scrollBy(0, 600));
            await page.waitForTimeout(1000);
        }

        return await page.evaluate(() => {
            const results = [];
            const cards = document.querySelectorAll(
                'dhi-search-card, [class*="search-card"], [class*="JobCard"], .card-content'
            );

            cards.forEach((card) => {
                const titleEl = card.querySelector(
                    '.card-title-link, a[data-cy="card-title-link"], a[href*="/job-detail/"], [class*="cardTitle"] a, h5 a'
                );
                const title = titleEl?.innerText.trim();
                const link = titleEl?.href;

                const company = card.querySelector(
                    '.card-company a, [data-cy="search-result-company-name"], [class*="companyName"]'
                )?.innerText.trim();

                const loc = card.querySelector(
                    '.card-location, [data-cy="search-result-location"], [class*="location"]'
                )?.innerText.trim();

                const salary = card.querySelector(
                    '.card-salary, [class*="salary"], [class*="compensation"]'
                )?.innerText.trim() || null;

                const posted = card.querySelector(
                    '.card-posted-date, [class*="posted"], [class*="date"]'
                )?.innerText.trim() || null;

                if (title && link) {
                    results.push({
                        title,
                        company,
                        location: loc || 'Remote',
                        link: link.startsWith('http') ? link : 'https://www.dice.com' + link,
                        salary,
                        postedAt: posted,
                    });
                }
            });
            return results;
        });
    }
}

module.exports = DiceScraper;
