const BaseScraper = require('./BaseScraper');
const { parseLaimoonListing, parseJobPostingJsonLd } = require('./parsers');

const SELECTORS = {
    card: '.job-item, .search-result-item',
    title: 'h2 a, .job-title a',
    company: '.company-name',
    location: '.location',
    description: '.job-description',
};

class LaimoonScraper extends BaseScraper {
    constructor() {
        super('Laimoon');
        this.selectors = SELECTORS;
    }

    buildUrl(keyword, location = 'uae', pageNum = 1) {
        const slug = String(keyword || 'developer').toLowerCase().trim().replace(/[^a-z0-9]+/g, '-');
        const locLower = String(location || '').toLowerCase();
        const locSlug = locLower.includes('dubai') ? 'uae/dubai' : 'uae';
        const base = `https://jobs.laimoon.com/${locSlug}/${slug}`;
        return pageNum > 1 ? `${base}?page=${pageNum}` : base;
    }

    parseListingHtml(html) {
        return parseLaimoonListing(html);
    }

    parseDetailHtml(html, url) {
        return parseJobPostingJsonLd(html, url) || {};
    }
}

module.exports = LaimoonScraper;
