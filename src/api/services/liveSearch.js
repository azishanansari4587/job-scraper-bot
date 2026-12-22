const ScraperManager = require('../../scrapers/ScraperManager');
const config = require('../../config/env');

// On-demand scraping for the public portal: scrape only what a visitor searched for.
// shortcut: in-memory state and one worker per server process, move to a DB-backed queue if you run several servers.
const FRESH_MS = 3 * 60 * 60 * 1000;   // same search is not re-scraped for 3 hours
const RETRY_FAILED_MS = 10 * 60 * 1000;
const MAX_QUEUE = 20;

const state = new Map(); // key -> { status: 'queued' | 'running' | 'done' | 'failed', at }
const queue = [];
let busy = false;
let manager;

const keyOf = (keyword, location) => `${keyword.toLowerCase()}|${location.toLowerCase()}`;

async function pump() {
    if (busy) return;
    busy = true;
    while (queue.length) {
        const { key, keyword, location } = queue.shift();
        state.set(key, { status: 'running', at: Date.now() });
        try {
            manager = manager || new ScraperManager();
            await manager.runAll(keyword, location, config.scheduler.ownerUserId, { maxPages: 1, maxDetailJobs: 10 });
            state.set(key, { status: 'done', at: Date.now() });
        } catch (err) {
            console.error(`Live search failed for "${keyword}":`, err.message);
            state.set(key, { status: 'failed', at: Date.now() });
        }
    }
    busy = false;
}

/** Current status of a search: 'none' | 'queued' | 'running' | 'fresh' | 'failed'. */
function getStatus(keyword, location) {
    const s = state.get(keyOf(keyword, location));
    if (!s) return 'none';
    return s.status === 'done' ? (Date.now() - s.at < FRESH_MS ? 'fresh' : 'none') : s.status;
}

/** Start a scrape unless the same search is already queued, running, fresh, or recently failed. */
function request(keyword, location) {
    const key = keyOf(keyword, location);
    const s = state.get(key);
    if (s && (s.status === 'queued' || s.status === 'running')) return s.status;
    if (s?.status === 'done' && Date.now() - s.at < FRESH_MS) return 'fresh';
    if (s?.status === 'failed' && Date.now() - s.at < RETRY_FAILED_MS) return 'failed';
    if (queue.length >= MAX_QUEUE) return 'busy';

    for (const [k, v] of state) if (v.status !== 'queued' && v.status !== 'running' && Date.now() - v.at > FRESH_MS) state.delete(k);
    state.set(key, { status: 'queued', at: Date.now() });
    queue.push({ key, keyword, location });
    pump();
    return 'queued';
}

module.exports = { request, getStatus };
