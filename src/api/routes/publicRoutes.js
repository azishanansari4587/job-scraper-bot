const { Op } = require('sequelize');
const express = require('express');
const router = express.Router();
const { Job } = require('../../models');
const config = require('../../config/env');
const liveSearch = require('../services/liveSearch');

// Public, read-only view of the shared job pool (owned by SYSTEM_OWNER_USER_ID).
// Never exposes contact emails; high scam-risk jobs are always hidden.
const LIST_FIELDS = [
    'id', 'title', 'company', 'location', 'emirate', 'category', 'subCategory', 'fitLevel',
    'employmentType', 'salaryRange', 'visaInfo', 'walkIn', 'postedAt', 'createdAt', 'platform',
];

const poolWhere = () => ({
    userId: config.scheduler.ownerUserId,
    scamRisk: { [Op.ne]: 'high' },
});

// GET /api/public/jobs?keyword=&emirate=&subCategory=A,B&page=&limit=
router.get('/jobs', async (req, res) => {
    try {
        const page = Math.max(1, parseInt(req.query.page, 10) || 1);
        const limit = Math.min(50, Math.max(1, parseInt(req.query.limit, 10) || 12));
        const { keyword, emirate, subCategory } = req.query;

        const where = poolWhere();
        const and = [];
        if (keyword) {
            and.push({ [Op.or]: [
                { title: { [Op.like]: `%${keyword}%` } },
                { company: { [Op.like]: `%${keyword}%` } },
            ] });
        }
        if (emirate) and.push({ [Op.or]: [{ emirate }, { location: { [Op.like]: `%${emirate}%` } }] });
        if (subCategory) where.subCategory = { [Op.in]: String(subCategory).split(',').map((s) => s.trim()).filter(Boolean) };
        if (and.length) where[Op.and] = and;

        const { rows, count } = await Job.findAndCountAll({
            where,
            attributes: LIST_FIELDS,
            order: [['created_at', 'DESC']],
            limit,
            offset: (page - 1) * limit,
        });

        res.json({ success: true, data: rows, pagination: { page, limit, total: count, totalPages: Math.ceil(count / limit) } });
    } catch (error) {
        res.status(500).json({ success: false, error: 'Failed to load jobs' });
    }
});

// GET /api/public/jobs/:id
router.get('/jobs/:id', async (req, res) => {
    try {
        const job = await Job.findOne({
            where: { ...poolWhere(), id: req.params.id },
            attributes: [...LIST_FIELDS, 'description', 'jobLink', 'applyMethod'],
        });
        if (!job) return res.status(404).json({ success: false, error: 'Job not found' });
        res.json({ success: true, data: job });
    } catch (error) {
        res.status(500).json({ success: false, error: 'Failed to load job' });
    }
});

// --- Live search: scrape only what the visitor asked for ---
const EMIRATES = ['Dubai', 'Abu Dhabi', 'Sharjah', 'Ajman', 'Ras Al Khaimah', 'Fujairah', 'Umm Al Quwain'];
const KEYWORD_RE = /^[\p{L}\p{N} .+#&/-]{2,40}$/u;
const hits = new Map(); // ip -> start times of scrapes this visitor triggered in the last hour

function parseSearch(src) {
    const keyword = String(src.keyword || '').trim().replace(/\s+/g, ' ');
    if (!KEYWORD_RE.test(keyword)) return null;
    const emirate = EMIRATES.find((e) => e === src.emirate);
    return { keyword, location: emirate ? `${emirate}, UAE` : 'UAE' };
}

// POST /api/public/search { keyword, emirate? } -> starts a background scrape, returns its status
router.post('/search', (req, res) => {
    if (process.env.PUBLIC_LIVE_SEARCH === 'false') return res.json({ success: true, status: 'off' });
    const q = parseSearch(req.body || {});
    if (!q) return res.status(400).json({ success: false, error: 'Please type a job title (2-40 letters).' });

    // Only a request that would start a new scrape counts against the visitor's limit.
    if (liveSearch.getStatus(q.keyword, q.location) === 'none') {
        const now = Date.now();
        const recent = (hits.get(req.ip) || []).filter((t) => now - t < 3600000);
        if (recent.length >= 5) return res.status(429).json({ success: false, error: 'Too many new searches. Please try again in an hour.' });
        hits.set(req.ip, [...recent, now]);
    }
    res.json({ success: true, status: liveSearch.request(q.keyword, q.location) });
});

// GET /api/public/search/status?keyword=&emirate=
router.get('/search/status', (req, res) => {
    const q = parseSearch(req.query);
    if (!q) return res.status(400).json({ success: false, error: 'Invalid search' });
    res.json({ success: true, status: liveSearch.getStatus(q.keyword, q.location) });
});

module.exports = router;
