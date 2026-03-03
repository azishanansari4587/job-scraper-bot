const BaseScraper = require('./BaseScraper');

class IntershalaScraper extends BaseScraper {
    constructor() {
        super('Internshala');
    }

    buildUrl(keyword, location) {
        // Internshala uses slug-based URLs for search
        const slug = keyword.toLowerCase().replace(/[\s.]+/g, '-');
        if (location && location.toLowerCase() !== 'remote') {
            return `https://internshala.com/internships/${slug}-internship-in-${location.toLowerCase().replace(/\s+/g, '-')}`;
        }
        return `https://internshala.com/internships/${slug}-internship`;
    }

    getWaitTime() {
        return 4000;
    }

    async extractJobs(page) {
        // Scroll to load lazy content
        for (let i = 0; i < 3; i++) {
            await page.evaluate(() => window.scrollBy(0, 600));
            await page.waitForTimeout(800);
        }

        return await page.evaluate(() => {
            const results = [];
            const cards = document.querySelectorAll('.individual_internship, .internship_meta, [class*="internship-card"]');

            cards.forEach((card) => {
                const titleEl = card.querySelector('.heading_4_5 a, h3 a, .job-internship-name a');
                const title = titleEl?.innerText.trim();
                const link = titleEl?.href;
                const company = card.querySelector('.heading_6, .company-name, .link_display_like_text')?.innerText.trim();
                const loc = card.querySelector('.location_link, #location_names a, .location a')?.innerText.trim();
                const stipend = card.querySelector('.stipend, .desktop-stipend')?.innerText.trim() || null;
                const duration = card.querySelector('.other_detail_item:nth-child(2) .item_body')?.innerText.trim() || null;

                if (title && link) {
                    results.push({
                        title,
                        company,
                        location: loc || 'Remote',
                        link: link.startsWith('http') ? link : 'https://internshala.com' + link,
                        salary: stipend,
                        experienceLevel: 'Internship',
                        description: duration ? `Duration: ${duration}` : null,
                    });
                }
            });
            return results;
        });
    }
}

module.exports = IntershalaScraper;
