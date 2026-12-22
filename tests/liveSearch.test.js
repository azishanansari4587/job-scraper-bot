const test = require('node:test');
const assert = require('node:assert/strict');
const path = require('node:path');

// Fake scraper manager: records calls, finishes when we say so.
const calls = [];
let release;
const smPath = require.resolve('../src/scrapers/ScraperManager');
require.cache[smPath] = { id: smPath, filename: smPath, loaded: true, exports: class {
    runAll(keyword, location, userId, options) {
        calls.push({ keyword, location, userId, options });
        return new Promise((resolve) => { release = resolve; });
    }
} };
const liveSearch = require(path.join('..', 'src', 'api', 'services', 'liveSearch'));

test('live search scrapes a keyword once, caps the work, and reports fresh afterwards', async () => {
    assert.equal(liveSearch.request('Warehouse', 'Dubai, UAE'), 'queued');
    assert.equal(liveSearch.request('warehouse', 'Dubai, UAE'), 'running'); // same search, different case: no second scrape
    await new Promise((r) => setImmediate(r));
    assert.equal(calls.length, 1);
    assert.deepEqual(calls[0].options, { maxPages: 1, maxDetailJobs: 10 });

    release([]); // scrape finishes
    await new Promise((r) => setImmediate(r));
    assert.equal(liveSearch.getStatus('Warehouse', 'Dubai, UAE'), 'fresh');
    assert.equal(liveSearch.request('Warehouse', 'Dubai, UAE'), 'fresh');
    assert.equal(calls.length, 1);
});

test('only one scrape runs at a time; the next search waits in the queue', async () => {
    liveSearch.request('Data Entry', 'UAE');
    liveSearch.request('Storekeeper', 'UAE');
    await new Promise((r) => setImmediate(r));
    assert.equal(liveSearch.getStatus('Data Entry', 'UAE'), 'running');
    assert.equal(liveSearch.getStatus('Storekeeper', 'UAE'), 'queued');
    release([]);
    await new Promise((r) => setImmediate(r));
    assert.equal(liveSearch.getStatus('Storekeeper', 'UAE'), 'running');
    release([]);
});
