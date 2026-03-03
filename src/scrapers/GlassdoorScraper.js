const BaseScraper = require('./BaseScraper');

class GlassdoorScraper extends BaseScraper {
    constructor() {
        super('Glassdoor');
    }

    buildUrl(keyword, location) {
        const params = new URLSearchParams();
        params.set('sc.keyword', keyword);
        if (location && location.toLowerCase() !== 'remote') {
            params.set('locT', 'C');
            params.set('locKeyword', location);
        }
        return `https://www.glassdoor.com/Job/jobs.htm?${params.toString()}`;
    }

    getWaitTime() {
        return 6000; // Glassdoor is heavy, needs more time
    }

    async extractJobs(page) {
        // Scroll to load lazy content
        for (let i = 0; i < 3; i++) {
            await page.evaluate(() => window.scrollBy(0, 600));
            await page.waitForTimeout(1000);
        }

        return await page.evaluate(() => {
            const results = [];
            const cards = document.querySelectorAll(
                '[data-test="jobListing"], .react-job-listing, li[data-id], .JobsList_jobListItem__wjTHv, [class*="JobCard"]'
            );

            cards.forEach((card) => {
                const titleEl = card.querySelector(
                    '[data-test="job-title"], a[data-test="job-link"], .job-title, [class*="jobTitle"] a, a[href*="/job-listing/"]'
                );
                const title = titleEl?.innerText.trim();
                const link = titleEl?.href || titleEl?.closest('a')?.href;

                const company = card.querySelector(
                    '[data-test="emp-name"], .employer-name, [class*="EmployerProfile"], [class*="companyName"]'
                )?.innerText.trim();

                const loc = card.querySelector(
                    '[data-test="emp-location"], .location, [class*="location"], [class*="Location"]'
                )?.innerText.trim();

                const salary = card.querySelector(
                    '[data-test="detailSalary"], .salary-estimate, [class*="salary"], [class*="SalaryEstimate"]'
                )?.innerText.trim() || null;

                if (title && link) {
                    results.push({
                        title,
                        company,
                        location: loc || 'Remote',
                        link: link.startsWith('http') ? link : 'https://www.glassdoor.com' + link,
                        salary,
                    });
                }
            });
            return results;
        });
    }
}

module.exports = GlassdoorScraper;
