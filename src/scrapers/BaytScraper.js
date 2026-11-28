const BaseScraper = require('./BaseScraper');
const { parseBaytListing, parseBaytDetail } = require('./parsers');

const SELECTORS = {
    card: '[data-js-aid="jobListing"], li.has-pointer-d, .t-card',
    title: 'h2 a, .jb-title a, a[href*="/en/uae/jobs/"]',
    company: '.t-mute a, .jb-company, [class*="company"]',
    location: '.jb-loc, [class*="location"]',
    description: '.card-content, [data-js-aid="jobDescription"]',
};

class BaytScraper extends BaseScraper {
    constructor() {
        super('Bayt');
        this.selectors = SELECTORS;
    }

    buildUrl(keyword, location = 'UAE', pageNum = 1) {
        const slug = String(keyword || 'jobs').toLowerCase().trim().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
        const locLower = String(location || '').toLowerCase();
        const region = locLower.includes('abu dhabi') ? 'uae/jobs-in-abu-dhabi'
            : locLower.includes('sharjah') ? 'uae/jobs-in-sharjah'
            : 'uae/jobs';
        const base = slug ? `https://www.bayt.com/en/${region}/${slug}-jobs/` : `https://www.bayt.com/en/${region}/`;
        return pageNum > 1 ? `${base}?page=${pageNum}` : base;
    }

    parseListingHtml(html) {
        return parseBaytListing(html);
    }

    parseDetailHtml(html, url) {
        return parseBaytDetail(html, url);
    }
}

module.exports = BaytScraper;
