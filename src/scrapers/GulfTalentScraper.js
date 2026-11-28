const BaseScraper = require('./BaseScraper');
const { parseGulfTalentListing, parseGulfTalentDetail } = require('./parsers');

const SELECTORS = {
    card: '.job-listing, .job-card, tr.job, .listing-item',
    title: 'a[href*="/jobs/"], h2 a, h3 a',
    company: '.company-name, .employer',
    location: '.location, [class*="location"]',
    description: '.job-description, #job-description',
};

class GulfTalentScraper extends BaseScraper {
    constructor() {
        super('GulfTalent');
        this.selectors = SELECTORS;
    }

    buildUrl(keyword, location = 'UAE', pageNum = 1) {
        const params = new URLSearchParams();
        if (keyword) params.set('keywords', keyword);
        if (pageNum > 1) params.set('start', String((pageNum - 1) * 25));
        const locLower = String(location || '').toLowerCase();
        const pathPrefix = locLower.includes('saudi') ? 'saudi-arabia'
            : locLower.includes('qatar') ? 'qatar'
            : 'uae';
        return `https://www.gulftalent.com/${pathPrefix}/jobs?${params.toString()}`;
    }

    shouldCaptureApiResponse(url) {
        return url.includes('/api/jobs/search');
    }

    async extractListing(page, apiPayloads) {
        const html = await page.content();
        const apiHit = apiPayloads.find((p) => p.url.includes('/api/jobs/search') && Array.isArray(p.data?.positions) && p.data.positions.length > 0);
        return this.parseListingHtml(html, apiHit ? apiHit.data : null);
    }

    parseListingHtml(html, apiJson = null) {
        return parseGulfTalentListing(html, apiJson);
    }

    parseDetailHtml(html, url) {
        return parseGulfTalentDetail(html, url);
    }
}

module.exports = GulfTalentScraper;
