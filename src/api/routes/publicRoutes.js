const { Op } = require('sequelize');
const express = require('express');
const router = express.Router();
const { Job } = require('../../models');
const config = require('../../config/env');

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

module.exports = router;
