const BaseScraper = require('./BaseScraper');
const { parseIndeedListing, parseJobPostingJsonLd } = require('./parsers');

const SELECTORS = {
    card: '.job_seen_beacon',
    title: 'h2.jobTitle span',
    company: '[data-testid="company-name"]',
    location: '[data-testid="text-location"]',
    link: 'a.jcs-JobTitle',
    description: '#jobDescriptionText',
};

class IndeedScraper extends BaseScraper {
    constructor() {
        super('Indeed');
        this.selectors = SELECTORS;
    }

    buildUrl(keyword, location = 'Dubai', pageNum = 1) {
        const params = new URLSearchParams();
        params.set('q', keyword || 'developer');
        params.set('l', location || 'Dubai');
        if (pageNum > 1) params.set('start', String((pageNum - 1) * 10));
        return `https://ae.indeed.com/jobs?${params.toString()}`;
    }

    getWaitTime() {
        return 5000;
    }

    parseListingHtml(html) {
        return parseIndeedListing(html);
    }

    parseDetailHtml(html, url) {
        return parseJobPostingJsonLd(html, url) || {};
    }
}

module.exports = IndeedScraper;
