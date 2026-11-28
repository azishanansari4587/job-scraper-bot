const BaseScraper = require('./BaseScraper');
const { parseGlassdoorListing, parseGlassdoorDetail } = require('./parsers');

const SELECTORS = {
    card: '[data-test="jobListing"], .JobsList_jobListItem__wjTHv',
    title: '[data-test="job-title"], a[data-test="job-link"]',
    company: '[data-test="emp-name"]',
    location: '[data-test="emp-location"]',
    description: '.JobDetails_jobDescription__uW_fK, [data-test="description"]',
};

class GlassdoorScraper extends BaseScraper {
    constructor() {
        super('Glassdoor');
        this.selectors = SELECTORS;
        this.maxPages = 1;
    }

    buildUrl(keyword, location = 'Dubai', pageNum = 1) {
        const kwSlug = String(keyword || 'developer').toLowerCase().trim().replace(/[^a-z0-9]+/g, '-');
        const locLower = String(location || '').toLowerCase();
        if (locLower.includes('abu dhabi')) {
            return `https://www.glassdoor.com/Job/abu-dhabi-${kwSlug}-jobs-SRCH_IL.0,9_IC2527722_KO10,${10 + kwSlug.length}.htm`;
        }
        return `https://www.glassdoor.com/Job/dubai-${kwSlug}-jobs-SRCH_IL.0,5_IC2204498_KO6,${6 + kwSlug.length}.htm${pageNum > 1 ? `?p=${pageNum}` : ''}`;
    }

    getWaitTime() {
        return 5000;
    }

    parseListingHtml(html) {
        return parseGlassdoorListing(html);
    }

    parseDetailHtml(html, url) {
        return parseGlassdoorDetail(html, url);
    }
}

module.exports = GlassdoorScraper;
