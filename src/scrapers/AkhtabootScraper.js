const BaseScraper = require('./BaseScraper');
const { parseAkhtabootListing, parseAkhtabootDetail } = require('./parsers');

const SELECTORS = {
    card: '.job-content',
    title: 'a.job-link h4',
    company: 'p strong',
    location: 'p strong span',
    description: '.job-description, #job-description',
};

class AkhtabootScraper extends BaseScraper {
    constructor() {
        super('Akhtaboot');
        this.selectors = SELECTORS;
    }

    buildUrl(keyword, location = 'uae', pageNum = 1) {
        const params = new URLSearchParams();
        if (keyword) params.set('q', keyword);
        if (pageNum > 1) params.set('page', String(pageNum));
        const locLower = String(location || '').toLowerCase();
        const countrySlug = locLower.includes('saudi') ? 'saudi-arabia'
            : locLower.includes('qatar') ? 'qatar'
            : locLower.includes('kuwait') ? 'kuwait'
            : locLower.includes('oman') ? 'oman'
            : locLower.includes('bahrain') ? 'bahrain'
            : 'uae';
        return `https://www.akhtaboot.com/en/${countrySlug}/jobs?${params.toString()}`;
    }

    parseListingHtml(html) {
        return parseAkhtabootListing(html);
    }

    parseDetailHtml(html, url) {
        return parseAkhtabootDetail(html, url);
    }
}

module.exports = AkhtabootScraper;
