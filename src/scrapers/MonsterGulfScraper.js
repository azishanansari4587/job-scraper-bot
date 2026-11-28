const BaseScraper = require('./BaseScraper');
const { parseFounditListing, parseFounditDetail } = require('./parsers');

const SELECTORS = {
    card: '.srpResultCardContainer, [class*="cardContainer"]',
    title: '.jobTitle a, h3',
    company: '.companyName, [class*="companyName"]',
    location: '.details.location',
    description: '.jobDescription, [class*="jobDescription"]',
};

class MonsterGulfScraper extends BaseScraper {
    constructor() {
        super('MonsterGulf');
        this.selectors = SELECTORS;
    }

    buildUrl(keyword, location = 'Dubai', pageNum = 1) {
        const params = new URLSearchParams();
        params.set('sort', '1');
        params.set('limit', '15');
        params.set('query', keyword || 'developer');
        params.set('locations', location || 'Dubai');
        if (pageNum > 1) params.set('start', String((pageNum - 1) * 15));
        return `https://www.founditgulf.com/srp/results?${params.toString()}`;
    }

    shouldCaptureApiResponse(url) {
        return url.includes('/middleware/jobsearch');
    }

    getWaitTime() {
        return 4500;
    }

    async extractListing(page, apiPayloads) {
        const hit = apiPayloads.find((p) => p.url.includes('/middleware/jobsearch'));
        if (hit?.data) {
            return parseFounditListing(hit.data);
        }
        return [];
    }

    parseListingHtml(jsonPayload) {
        if (typeof jsonPayload === 'string') {
            try { return parseFounditListing(JSON.parse(jsonPayload)); } catch { return []; }
        }
        return parseFounditListing(jsonPayload);
    }

    async fetchDetailCustom(page, job) {
        if (!job.jobId) return null;
        try {
            const resp = await page.context().request.get(`https://www.founditgulf.com/middleware/jobdetail/${job.jobId}`, {
                headers: {
                    Accept: 'application/json, text/plain, */*',
                    Referer: 'https://www.founditgulf.com/srp/results',
                },
                timeout: 15000,
            });
            if (resp.ok()) {
                const json = await resp.json();
                const parsed = parseFounditDetail(json, job.link);
                if (parsed?.description) return parsed;
            }
            // Fallback: navigate and call fetch inside same-origin page
            await page.goto('https://www.founditgulf.com/srp/results', { waitUntil: 'domcontentloaded', timeout: 15000 });
            const json = await page.evaluate(async (id) => {
                const r = await fetch(`/middleware/jobdetail/${id}`, { headers: { Accept: 'application/json' } });
                return r.ok ? await r.json() : null;
            }, job.jobId);
            return json ? parseFounditDetail(json, job.link) : null;
        } catch {
            return null;
        }
    }
}

module.exports = MonsterGulfScraper;
