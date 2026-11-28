const BaseScraper = require('./BaseScraper');
const { parseDubizzleListing, parseJobPostingJsonLd } = require('./parsers');

const SELECTORS = {
    card: '[data-testid="listing-card"], article',
    title: 'h2, [data-testid="subheading-text"]',
    company: '[data-testid="company-name"]',
    location: '[data-testid="listing-location"]',
    description: '[data-testid="listing-description"]',
};

class DubizzleScraper extends BaseScraper {
    constructor() {
        super('Dubizzle');
        this.selectors = SELECTORS;
    }

    buildUrl(keyword, location = 'Dubai', pageNum = 1) {
        const params = new URLSearchParams();
        if (keyword) params.set('keywords', keyword);
        if (pageNum > 1) params.set('page', String(pageNum));
        const sub = String(location || '').toLowerCase().includes('abu dhabi') ? 'abudhabi' : 'dubai';
        return `https://${sub}.dubizzle.com/jobs/?${params.toString()}`;
    }

    parseListingHtml(html) {
        return parseDubizzleListing(html);
    }

    parseDetailHtml(html, url) {
        return parseJobPostingJsonLd(html, url) || {};
    }
}

module.exports = DubizzleScraper;
