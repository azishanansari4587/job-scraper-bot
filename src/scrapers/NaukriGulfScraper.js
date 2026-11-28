const BaseScraper = require('./BaseScraper');
const { parseNaukriGulfListing, parseNaukriGulfDetail } = require('./parsers');

const SELECTORS = {
    card: '.srp-tuple, .jobTuple, .ng-box',
    title: 'a.desig, h2 a, a[href*="-jid-"]',
    company: '.org, .company-name',
    location: '.loc, .location',
    description: '.job-desc, .jd-desc',
};

class NaukriGulfScraper extends BaseScraper {
    constructor() {
        super('NaukriGulf');
        this.selectors = SELECTORS;
    }

    buildUrl(keyword, location = 'UAE', pageNum = 1) {
        const slug = String(keyword || 'developer').toLowerCase().trim().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
        const locLower = String(location || '').toLowerCase();
        const locSlug = locLower.includes('dubai') ? 'dubai'
            : locLower.includes('abu dhabi') ? 'abu-dhabi'
            : locLower.includes('sharjah') ? 'sharjah'
            : 'uae';
        const base = `https://www.naukrigulf.com/${slug}-jobs-in-${locSlug}`;
        return pageNum > 1 ? `${base}-${pageNum}` : base;
    }

    getWaitTime() {
        return 4500;
    }

    parseListingHtml(html) {
        return parseNaukriGulfListing(html);
    }

    parseDetailHtml(html, url) {
        return parseNaukriGulfDetail(html, url);
    }
}

module.exports = NaukriGulfScraper;
