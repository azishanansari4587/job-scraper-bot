const { chromium } = require('playwright-extra');
const stealth = require('puppeteer-extra-plugin-stealth')();
const { ScraperRun, Job } = require('../models');
const config = require('../config/env');
const { detectBlockFromContent, mergeDetailWithBase } = require('./parsers');

chromium.use(stealth);

function sleep(ms) {
    return new Promise((resolve) => setTimeout(resolve, ms));
}

function randomDelayMs(minMs = 1000, maxMs = 3000) {
    return Math.floor(minMs + Math.random() * (maxMs - minMs));
}

/**
 * BaseScraper — Shared browser reuse, pagination, block detection, retry/backoff, and detail-page enrichment.
 */
class BaseScraper {
    constructor(platformName) {
        this.platformName = platformName;
        this.maxPages = config.scraper.maxPages || 3;
        this.detailConcurrency = 2;
    }

    buildUrl(keyword, location, pageNum = 1) {
        throw new Error('buildUrl() must be implemented by subclass');
    }

    /** Override in subclass to parse listing HTML/DOM/API responses */
    async extractListing(page, apiPayloads, keyword, location) {
        const html = await page.content();
        return this.parseListingHtml(html, apiPayloads);
    }

    parseListingHtml() {
        return [];
    }

    parseDetailHtml() {
        return {};
    }

    /** Override if detail page needs custom navigation URL (e.g. LinkedIn guest) */
    getDetailUrl(job) {
        return job.link;
    }

    /** Override if detail page can be fetched via browser-context API (e.g. Foundit) */
    async fetchDetailCustom() {
        return null;
    }

    /** Hook for recording API responses during listing navigation */
    shouldCaptureApiResponse() {
        return false;
    }

    getWaitTime() {
        return 3500;
    }

    async withRetries(fn, maxRetries = 2) {
        let lastError;
        for (let attempt = 0; attempt <= maxRetries; attempt++) {
            try {
                return await fn();
            } catch (err) {
                lastError = err;
                const msg = err?.message || '';
                const isPermanentBlock = /Blocked \(|ERR_NAME_NOT_RESOLVED|ERR_CONNECTION_REFUSED/i.test(msg);
                if (isPermanentBlock || attempt >= maxRetries) {
                    throw err;
                }
                const backoff = 1500 * Math.pow(2, attempt);
                await sleep(backoff);
            }
        }
        throw lastError;
    }

    async navigateAndCheck(page, url) {
        const apiPayloads = [];
        const onResponse = async (res) => {
            try {
                if (res.status() === 200 && this.shouldCaptureApiResponse(res.url())) {
                    const ct = res.headers()['content-type'] || '';
                    if (ct.includes('application/json')) {
                        const json = await res.json();
                        apiPayloads.push({ url: res.url(), data: json });
                    }
                }
            } catch {
                // Ignore response body errors
            }
        };
        page.on('response', onResponse);

        try {
            const resp = await page.goto(url, { waitUntil: 'domcontentloaded', timeout: 25000 });
            await page.waitForTimeout(this.getWaitTime());
            const status = resp ? resp.status() : 200;
            const title = await page.title().catch(() => '');
            const html = await page.content().catch(() => '');
            const bodyText = await page.evaluate(() => document.body?.innerText || '').catch(() => '');

            const blockReason = detectBlockFromContent({
                status,
                title,
                html,
                bodyText,
                url: page.url(),
            });
            if (blockReason) {
                const err = new Error(blockReason);
                err.isDegraded = true;
                throw err;
            }
            return { html, apiPayloads, status };
        } finally {
            page.off('response', onResponse);
        }
    }

    async fetchDetailsWithPool(context, jobs, existingLinks) {
        const toFetch = jobs.filter((j) => j.link && !existingLinks.has(j.link));
        const skippedCount = jobs.length - toFetch.length;
        if (skippedCount > 0) {
            console.log(`⏭️  [${this.platformName}] Skipped ${skippedCount} already-saved URLs for detail fetch`);
        }

        const resultsByLink = new Map();
        let idx = 0;
        let blockedReason = null;

        const worker = async () => {
            while (idx < toFetch.length && !blockedReason) {
                const currentIndex = idx++;
                const job = toFetch[currentIndex];
                const detailUrl = this.getDetailUrl(job);

                await sleep(randomDelayMs(1000, 3000));
                if (blockedReason) break;

                const page = await context.newPage();
                try {
                    const custom = await this.fetchDetailCustom(page, job);
                    if (custom) {
                        resultsByLink.set(job.link, mergeDetailWithBase(job, custom, detailUrl));
                        continue;
                    }

                    const { html } = await this.withRetries(() => this.navigateAndCheck(page, detailUrl), 1);
                    const detail = this.parseDetailHtml(html, detailUrl);
                    resultsByLink.set(job.link, mergeDetailWithBase(job, detail, detailUrl));
                } catch (err) {
                    if (err.isDegraded || /Blocked \(/i.test(err.message)) {
                        blockedReason = err.message;
                        resultsByLink.set(job.link, mergeDetailWithBase(job, {}, detailUrl));
                    } else {
                        console.warn(`⚠️ [${this.platformName}] Detail failed for ${detailUrl}: ${err.message}`);
                        resultsByLink.set(job.link, mergeDetailWithBase(job, {}, detailUrl));
                    }
                } finally {
                    await page.close().catch(() => {});
                }
            }
        };

        const workers = Array.from({ length: Math.min(this.detailConcurrency, Math.max(1, toFetch.length)) }, () => worker());
        await Promise.all(workers);

        const enriched = jobs.map((j) => resultsByLink.get(j.link) || mergeDetailWithBase(j, {}, j.link));
        return { enriched, blockedReason };
    }

    /**
     * Run the scraper end-to-end with pagination, detail fetching, and run telemetry.
     */
    async scrape(keyword, location, userId = null, options = {}) {
        const startedAt = Date.now();
        const run = await ScraperRun.create({
            userId,
            platform: this.platformName,
            keyword,
            location,
            status: 'running',
            jobsFound: 0,
            jobsNew: 0,
        });

        const ownsBrowser = !options.browser;
        let browser = options.browser || null;
        let context = null;

        try {
            if (!browser) {
                browser = await chromium.launch({
                    headless: config.scraper.headless,
                    args: ['--no-sandbox', '--disable-setuid-sandbox'],
                });
            }

            context = await browser.newContext({
                viewport: { width: 1366, height: 768 },
                userAgent: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36',
                locale: 'en-US',
            });

            let existingLinks = options.existingLinks;
            if (!existingLinks) {
                const rows = await Job.findAll({
                    where: userId ? { userId } : {},
                    attributes: ['jobLink'],
                }).catch(() => []);
                existingLinks = new Set(rows.map((r) => r.jobLink).filter(Boolean));
            }

            const maxPages = Math.min(options.maxPages || this.maxPages || 3, this.maxPages || 3);
            const allListings = [];
            const seenLinks = new Set();
            let degradedReason = null;

            const listPage = await context.newPage();
            try {
                for (let p = 1; p <= maxPages; p++) {
                    const url = this.buildUrl(keyword, location, p);
                    console.log(`🔍 [${this.platformName}] Page ${p}/${maxPages}: ${url}`);

                    const { apiPayloads } = await this.withRetries(() => this.navigateAndCheck(listPage, url), 2);
                    const pageJobs = await this.extractListing(listPage, apiPayloads, keyword, location);

                    let addedOnPage = 0;
                    for (const job of pageJobs) {
                        if (job?.title && job?.link && !seenLinks.has(job.link)) {
                            seenLinks.add(job.link);
                            allListings.push({ ...job, source: this.platformName });
                            addedOnPage++;
                        }
                    }

                    if (addedOnPage === 0) break;
                    if (p < maxPages) await sleep(randomDelayMs(1000, 2000));
                }
            } catch (err) {
                const msg = err.message || 'Listing scrape error';
                if (err.isDegraded || /Blocked \(|ERR_NAME_NOT_RESOLVED|ERR_CONNECTION_REFUSED|ERR_CONNECTION_TIMED_OUT/i.test(msg)) {
                    degradedReason = msg;
                } else {
                    throw err;
                }
            } finally {
                await listPage.close().catch(() => {});
            }

            if (degradedReason && allListings.length === 0) {
                console.warn(`⚠️ [${this.platformName}] Marked degraded: ${degradedReason}`);
                await run.update({
                    status: 'degraded',
                    jobsFound: 0,
                    errorText: degradedReason,
                    durationMs: Date.now() - startedAt,
                });
                return { jobs: [], run, status: 'degraded', errorText: degradedReason };
            }

            const maxDetailJobs = options.maxDetailJobs || 30;
            const cappedListings = allListings.slice(0, maxDetailJobs);
            const { enriched, blockedReason: detailBlock } = await this.fetchDetailsWithPool(context, cappedListings, existingLinks);

            const finalStatus = (degradedReason || detailBlock) ? 'degraded' : 'success';
            const errorText = [degradedReason, detailBlock].filter(Boolean).join('; ') || null;

            await run.update({
                status: finalStatus,
                jobsFound: enriched.length,
                errorText,
                durationMs: Date.now() - startedAt,
            });

            console.log(`✅ [${this.platformName}] Parsed ${enriched.length} jobs (status=${finalStatus})`);
            return { jobs: enriched, run, status: finalStatus, errorText };
        } catch (error) {
            const msg = error.message || 'Unknown error';
            const isDnsOrNetwork = /ERR_NAME_NOT_RESOLVED|Blocked \(/i.test(msg);
            const status = isDnsOrNetwork ? 'degraded' : 'failed';
            console.error(`❌ [${this.platformName}] ${status}:`, msg);
            await run.update({
                status,
                errorText: msg,
                durationMs: Date.now() - startedAt,
            });
            return { jobs: [], run, status, errorText: msg };
        } finally {
            if (context) await context.close().catch(() => {});
            if (ownsBrowser && browser) await browser.close().catch(() => {});
        }
    }
}

module.exports = BaseScraper;
