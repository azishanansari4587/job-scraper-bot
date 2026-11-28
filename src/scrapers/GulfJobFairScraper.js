const BaseScraper = require('./BaseScraper');
const { parseGulfJobFairListing, parseGulfJobFairDetail } = require('./parsers');

const SELECTORS = {
    card: 'li.job_listing',
    title: '.position h3',
    company: 'ul.meta li.company',
    location: 'ul.meta li.location',
    employmentType: 'ul.meta li.job-type',
    description: '.job_description, .single_job_listing',
};

class GulfJobFairScraper extends BaseScraper {
    constructor() {
        super('GulfJobFair');
        this.selectors = SELECTORS;
    }

    buildUrl(keyword, location = 'UAE', pageNum = 1) {
        const params = new URLSearchParams();
        if (keyword) params.set('search_keywords', keyword);
        if (location && !/remote/i.test(location)) {
            params.set('search_location', location.replace(/,\s*UAE$/i, '').trim() || 'UAE');
        }
        const base = pageNum > 1
            ? `https://gulfjobfair.com/jobs/page/${pageNum}/`
            : 'https://gulfjobfair.com/jobs/';
        const qs = params.toString();
        return qs ? `${base}?${qs}` : base;
    }

    getWaitTime() {
        return 3500;
    }

    parseListingHtml(html) {
        return parseGulfJobFairListing(html);
    }

    parseDetailHtml(html, url) {
        return parseGulfJobFairDetail(html, url);
    }
}

module.exports = GulfJobFairScraper;
