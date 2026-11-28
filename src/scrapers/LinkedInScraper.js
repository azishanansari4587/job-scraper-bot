const BaseScraper = require('./BaseScraper');
const { parseLinkedInGuestListing, parseLinkedInGuestDetail } = require('./parsers');

const SELECTORS = {
    card: '.base-card',
    title: '.base-search-card__title',
    company: '.base-search-card__subtitle',
    location: '.job-search-card__location',
    link: 'a.base-card__full-link',
    description: '.show-more-less-html__markup, .description__text',
};

class LinkedInScraper extends BaseScraper {
    constructor() {
        super('LinkedIn');
        this.selectors = SELECTORS;
        // Keep LinkedIn public guest volume low to respect rate limits
        this.maxPages = 1;
        this.detailConcurrency = 1;
    }

    buildUrl(keyword, location = 'United Arab Emirates', pageNum = 1) {
        const params = new URLSearchParams();
        params.set('keywords', keyword || 'Software Engineer');
        params.set('location', location && !/remote/i.test(location) ? location : 'United Arab Emirates');
        params.set('start', String((pageNum - 1) * 25));
        return `https://www.linkedin.com/jobs-guest/jobs/api/seeMoreJobPostings/search?${params.toString()}`;
    }

    getDetailUrl(job) {
        if (job.jobId) {
            return `https://www.linkedin.com/jobs-guest/jobs/api/jobPosting/${job.jobId}`;
        }
        return job.link;
    }

    getWaitTime() {
        return 2500;
    }

    parseListingHtml(html) {
        return parseLinkedInGuestListing(html);
    }

    parseDetailHtml(html, url) {
        return parseLinkedInGuestDetail(html, url);
    }
}

module.exports = LinkedInScraper;
