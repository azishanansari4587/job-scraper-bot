const BaseScraper = require('./BaseScraper');

class IndeedScraper extends BaseScraper {
    constructor() {
        super('Indeed');
    }

    buildUrl(keyword, location) {
        return `https://in.indeed.com/jobs?q=${encodeURIComponent(keyword)}&l=${encodeURIComponent(location)}`;
    }

    getWaitTime() {
        return 5000; // Indeed needs more time
    }

    async extractJobs(page) {
        return await page.evaluate(() => {
            const results = [];
            const cards = document.querySelectorAll('.job_seen_beacon');

            cards.forEach((card) => {
                const title = card.querySelector('h2.jobTitle span')?.innerText.trim();
                const company = card.querySelector('[data-testid="company-name"]')?.innerText.trim();
                const loc = card.querySelector('[data-testid="text-location"]')?.innerText.trim();
                const linkElement = card.querySelector('a.jcs-JobTitle');
                const relativeLink = linkElement?.getAttribute('href');
                const salary = card.querySelector('.salary-snippet-container, .estimated-salary, .metadata.salary-snippet-container')?.innerText.trim() || null;

                if (title && relativeLink) {
                    results.push({
                        title,
                        company,
                        location: loc || 'Remote',
                        link: relativeLink.startsWith('http') ? relativeLink : 'https://in.indeed.com' + relativeLink,
                        salary,
                    });
                }
            });
            return results;
        });
    }
}

module.exports = IndeedScraper;
