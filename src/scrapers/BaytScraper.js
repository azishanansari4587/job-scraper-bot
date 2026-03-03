const BaseScraper = require('./BaseScraper');

class BaytScraper extends BaseScraper {
    constructor() {
        super('Bayt');
    }

    buildUrl(keyword, location) {
        const params = new URLSearchParams();
        params.set('keyword', keyword);
        if (location && location.toLowerCase() !== 'remote') {
            params.set('location', location);
        }
        return `https://www.bayt.com/en/jobs/?${params.toString()}`;
    }

    getWaitTime() {
        return 5000;
    }

    async extractJobs(page) {
        for (let i = 0; i < 3; i++) {
            await page.evaluate(() => window.scrollBy(0, 600));
            await page.waitForTimeout(800);
        }

        return await page.evaluate(() => {
            const results = [];
            const cards = document.querySelectorAll(
                '[data-js-aid="jobListing"], .has-overlay-on-hover, li[class*="job"], [class*="JobResult"], .t-card'
            );

            cards.forEach((card) => {
                const titleEl = card.querySelector(
                    'h2 a, .jb-title a, [class*="jobTitle"] a, a[href*="/en/job/"]'
                );
                const title = titleEl?.innerText.trim();
                const link = titleEl?.href;

                const company = card.querySelector(
                    '.t-mute a, [class*="companyName"], .jb-company, [class*="company"] a'
                )?.innerText.trim();

                const loc = card.querySelector(
                    '.jb-loc, [class*="location"], [class*="Location"]'
                )?.innerText.trim();

                const salary = card.querySelector(
                    '[class*="salary"], [class*="Salary"]'
                )?.innerText.trim() || null;

                const experience = card.querySelector(
                    '[class*="experience"], [class*="Experience"]'
                )?.innerText.trim() || null;

                if (title && link) {
                    results.push({
                        title,
                        company,
                        location: loc || 'Middle East',
                        link: link.startsWith('http') ? link : 'https://www.bayt.com' + link,
                        salary,
                        experienceLevel: experience,
                    });
                }
            });
            return results;
        });
    }
}

module.exports = BaytScraper;
