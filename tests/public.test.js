const test = require('node:test');
const assert = require('node:assert/strict');
const path = require('node:path');
const express = require('express');

// Stub the DB model so the route runs without MySQL; capture the query it builds.
let lastQuery;
const modelsPath = require.resolve('../src/models');
require.cache[modelsPath] = {
    id: modelsPath, filename: modelsPath, loaded: true,
    exports: { Job: {
        findAndCountAll: async (q) => { lastQuery = q; return { rows: [{ id: 1, title: 'Warehouse Assistant' }], count: 25 }; },
        findOne: async (q) => { lastQuery = q; return q.where.id === '1' ? { id: 1, title: 'Warehouse Assistant' } : null; },
    } },
};
const router = require(path.join('..', 'src', 'api', 'routes', 'publicRoutes'));

async function withServer(fn) {
    const app = express().use(express.json()).use('/api/public', router);
    const server = app.listen(0);
    try { await fn(`http://127.0.0.1:${server.address().port}/api/public`); } finally { server.close(); }
}

test('public jobs list needs no login, hides high scam risk, caps page size and never selects contact emails', async () => {
    await withServer(async (base) => {
        const res = await fetch(`${base}/jobs?keyword=warehouse&limit=999&subCategory=WAREHOUSE,DATA_ENTRY`);
        const body = await res.json();
        assert.equal(res.status, 200);
        assert.equal(body.pagination.total, 25);
        assert.equal(body.pagination.totalPages, 1); // 25 jobs, page size capped at 50
        assert.equal(lastQuery.limit, 50);
        assert.ok(lastQuery.where.scamRisk, 'scamRisk filter must always be applied');
        assert.equal(lastQuery.attributes.some((a) => /email/i.test(a)), false);
    });
});

test('public job detail returns 404 for unknown id', async () => {
    await withServer(async (base) => {
        assert.equal((await fetch(`${base}/jobs/1`)).status, 200);
        assert.equal((await fetch(`${base}/jobs/999`)).status, 404);
    });
});

test('public search rejects bad keywords before any scraping', async () => {
    await withServer(async (base) => {
        const post = (body) => fetch(`${base}/search`, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(body) });
        assert.equal((await post({ keyword: '' })).status, 400);
        assert.equal((await post({ keyword: 'x'.repeat(41) })).status, 400);
        assert.equal((await post({ keyword: '<script>alert(1)</script>' })).status, 400);
    });
});

// Sequelize keeps Op.and / Op.or as symbol keys; read the keyword's OR list out of the captured query.
const keywordConditions = (where) => {
    const andList = where[Object.getOwnPropertySymbols(where)[0]];
    const orGroup = andList[0];
    return orGroup[Object.getOwnPropertySymbols(orGroup)[0]];
};

test('keyword search also matches the role group, and filters map to real columns', async () => {
    await withServer(async (base) => {
        await fetch(`${base}/jobs?keyword=warehouse&fresher=1&visa=1&walkIn=1`);
        assert.ok(keywordConditions(lastQuery.where).some((c) => c.subCategory === 'WAREHOUSE'), 'storekeeper-type jobs must be included');
        assert.equal(lastQuery.where.fitLevel, 'FRESHER_FRIENDLY');
        assert.equal(lastQuery.where.visaInfo, 'VISA_PROVIDED');
        assert.equal(lastQuery.where.walkIn, true);

        await fetch(`${base}/jobs?keyword=sales`); // generic group: must NOT pull in every sales job
        assert.equal(keywordConditions(lastQuery.where).some((c) => c.subCategory), false);
    });
});
