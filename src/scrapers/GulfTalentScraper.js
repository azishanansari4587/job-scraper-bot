const BaseScraper = require('./BaseScraper');

class GulfTalentScraper extends BaseScraper {
    constructor() {
        super('GulfTalent');
    }

    buildUrl(keyword, location) {
        const params = new URLSearchParams();
        params.set('keywords', keyword);
        if (location && location.toLowerCase() !== 'remote') {
            params.set('location', location);
        }
        return `https://www.gulftalent.com/jobs?${params.toString()}`;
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
                '.job-listing, .job-card, [class*="JobCard"], [class*="job-item"], tr.job, .listing-item'
            );

            cards.forEach((card) => {
                const titleEl = card.querySelector(
                    'a[href*="/job/"], h2 a, h3 a, .job-title a, [class*="title"] a'
                );
                const title = titleEl?.innerText.trim();
                const link = titleEl?.href;

                const company = card.querySelector(
                    '.company-name, [class*="company"], [class*="Company"], .employer'
                )?.innerText.trim();

                const loc = card.querySelector(
                    '.location, [class*="location"], [class*="Location"]'
                )?.innerText.trim();

                const salary = card.querySelector(
                    '[class*="salary"], [class*="Salary"], .compensation'
                )?.innerText.trim() || null;

                const experience = card.querySelector(
                    '[class*="experience"], [class*="Experience"]'
                )?.innerText.trim() || null;

                if (title && link) {
                    results.push({
                        title,
                        company,
                        location: loc || 'Gulf Region',
                        link: link.startsWith('http') ? link : 'https://www.gulftalent.com' + link,
                        salary,
                        experienceLevel: experience,
                    });
                }
            });
            return results;
        });
    }
}

module.exports = GulfTalentScraper;
