const BaseScraper = require('./BaseScraper');

class NaukriGulfScraper extends BaseScraper {
    constructor() {
        super('NaukriGulf');
    }

    buildUrl(keyword, location) {
        // NaukriGulf uses slug-based URLs
        const slug = keyword.toLowerCase().replace(/[\s.]+/g, '-');
        if (location && location.toLowerCase() !== 'remote') {
            const locSlug = location.toLowerCase().replace(/\s+/g, '-');
            return `https://www.naukrigulf.com/${slug}-jobs-in-${locSlug}`;
        }
        return `https://www.naukrigulf.com/${slug}-jobs`;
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
                '.srp-tuple, .jobTuple, [class*="job-tuple"], [class*="jobTupleHeader"], .list-card'
            );

            cards.forEach((card) => {
                const titleEl = card.querySelector(
                    'a.desig, a[class*="title"], h2 a, .desig a, a[href*="/job/"]'
                );
                const title = titleEl?.innerText.trim();
                const link = titleEl?.href;

                const company = card.querySelector(
                    '.org, .company-name, [class*="company"], a[class*="comp"]'
                )?.innerText.trim();

                const loc = card.querySelector(
                    '.loc, .location, [class*="location"], [class*="Location"]'
                )?.innerText.trim();

                const salary = card.querySelector(
                    '.sal, [class*="salary"], [class*="Salary"]'
                )?.innerText.trim() || null;

                const experience = card.querySelector(
                    '.exp, [class*="experience"], [class*="Experience"]'
                )?.innerText.trim() || null;

                if (title && link) {
                    results.push({
                        title,
                        company,
                        location: loc || 'Gulf Region',
                        link: link.startsWith('http') ? link : 'https://www.naukrigulf.com' + link,
                        salary,
                        experienceLevel: experience,
                    });
                }
            });
            return results;
        });
    }
}

module.exports = NaukriGulfScraper;
