const { Op } = require('sequelize');
const express = require('express');
const router = express.Router();
const { Job, ScraperRun, UserProfile } = require('../../models');
const { generateResumeForJob } = require('../services/resumeService');
const AutoApplier = require('../../scrapers/AutoApplier');
const { requireAuth } = require('../middleware/auth');

router.use(requireAuth);

/**
 * GET /api/jobs
 * Paginated job list with filters.
 * Query params: page, limit, platform, keyword, location, sort, dateRange
 */
router.get('/', async (req, res) => {
    try {
        const {
            page = 1,
            limit = 20,
            platform,
            keyword,
            location,
            country,
            city,
            sort = 'newest',
            dateRange,
        } = req.query;

        const where = { userId: req.user.id };

        if (platform) {
            where.platform = platform;
        }

        if (keyword) {
            where.title = { [Op.like]: `%${keyword}%` };
        }

        const locationConditions = [];

        if (location) {
            // Support multi-value: "Remote,Hybrid" → OR search
            const modes = location.split(',').map(c => c.trim()).filter(Boolean);
            if (modes.length === 1) {
                locationConditions.push({ [Op.like]: `%${modes[0]}%` });
            } else if (modes.length > 1) {
                locationConditions.push({ [Op.or]: modes.map(m => ({ [Op.like]: `%${m}%` })) });
            }
        }

        if (city) {
            locationConditions.push({ [Op.like]: `%${city}%` });
        }

        if (country) {
            locationConditions.push({ [Op.like]: `%${country}%` });
        }

        if (locationConditions.length > 0) {
            if (locationConditions.length === 1) {
                where.location = locationConditions[0];
            } else {
                where.location = { [Op.and]: locationConditions };
            }
        }

        // Date range filter
        if (dateRange) {
            const now = new Date();
            let since;
            switch (dateRange) {
                case 'last24h':
                    since = new Date(now.getTime() - 24 * 60 * 60 * 1000);
                    break;
                case 'last7d':
                    since = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
                    break;
                case 'lastMonth':
                    since = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
                    break;
                case 'last3Months':
                    since = new Date(now.getTime() - 90 * 24 * 60 * 60 * 1000);
                    break;
            }
            if (since) {
                where.createdAt = { [Op.gte]: since };
            }
        }

        const order = sort === 'oldest'
            ? [['createdAt', 'ASC']]
            : [['createdAt', 'DESC']];

        const offset = (parseInt(page) - 1) * parseInt(limit);

        const { rows: jobs, count: total } = await Job.findAndCountAll({
            where,
            order,
            limit: parseInt(limit),
            offset,
        });

        res.json({
            success: true,
            data: jobs,
            pagination: {
                page: parseInt(page),
                limit: parseInt(limit),
                total,
                totalPages: Math.ceil(total / parseInt(limit)),
            },
        });
    } catch (error) {
        console.error('Error fetching jobs:', error.message);
        res.status(500).json({ success: false, error: error.message });
    }
});

/**
 * GET /api/jobs/stats
 * Job statistics — total per platform, latest scrape, etc.
 */
router.get('/stats', async (req, res) => {
    try {
        const userId = req.user.id;
        const totalJobs = await Job.count({ where: { userId } });

        // Count per platform
        const platforms = await Job.findAll({
            where: { userId },
            attributes: [
                'platform',
                [require('sequelize').fn('COUNT', require('sequelize').col('id')), 'count'],
            ],
            group: ['platform'],
        });

        // Latest scrape run
        const latestRun = await ScraperRun.findOne({
            where: { userId: req.user.id },
            order: [['id', 'DESC']],
        });

        // Jobs scraped today
        const today = new Date();
        today.setHours(0, 0, 0, 0);
        const todayCount = await Job.count({
            where: { userId, createdAt: { [Op.gte]: today } },
        });

        res.json({
            success: true,
            data: {
                totalJobs,
                todayCount,
                platforms: platforms.map((p) => ({
                    platform: p.platform,
                    count: parseInt(p.getDataValue('count')),
                })),
                lastScrape: latestRun
                    ? {
                        platform: latestRun.platform,
                        status: latestRun.status,
                    }
                    : null,
            },
        });
    } catch (error) {
        console.error('Error fetching stats:', error.message);
        res.status(500).json({ success: false, error: error.message });
    }
});

/**
 * GET /api/jobs/:id
 * Single job detail.
 */
router.get('/:id', async (req, res) => {
    try {
        const job = await Job.findOne({ where: { id: req.params.id, userId: req.user.id } });
        if (!job) {
            return res.status(404).json({ success: false, error: 'Job not found' });
        }
        res.json({ success: true, data: job });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
});

/**
 * POST /api/jobs/:id/generate-resume
 * Generate a tailored ATS-friendly resume for the given job.
 */
router.post('/:id/generate-resume', async (req, res) => {
    try {
        const job = await Job.findOne({ where: { id: req.params.id, userId: req.user.id } });
        if (!job) {
            return res.status(404).json({ success: false, error: 'Job not found' });
        }

        let profile = await UserProfile.findOne({ where: { userId: req.user.id } });
        if (!profile) {
            return res.status(400).json({ success: false, error: 'User profile not found. Please set it up first.' });
        }

        const resumePath = await generateResumeForJob(profile, job);

        res.json({ success: true, message: 'Resume generated successfully', path: resumePath });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
});

/**
 * POST /api/jobs/:id/apply
 * Auto-apply to the job using the dynamic resume generator.
 */
router.post('/:id/apply', async (req, res) => {
    try {
        const job = await Job.findOne({ where: { id: req.params.id, userId: req.user.id } });
        if (!job) {
            return res.status(404).json({ success: false, error: 'Job not found' });
        }

        let profile = await UserProfile.findOne({ where: { userId: req.user.id } });
        if (!profile) {
            return res.status(400).json({ success: false, error: 'User profile not found. Please set it up first.' });
        }

        const result = await AutoApplier.apply(job, profile);

        if (result.success) {
            job.autoApplied = true;
            job.status = 'applied';
            await job.save();
        }

        res.json({ success: result.success, message: result.message || 'Auto-apply attempted', data: result, job });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
});

/**
 * GET /api/jobs/suggestions
 * Fetch autocomplete suggestions based on keyword (roles, companies)
 */
router.get('/suggestions', async (req, res) => {
    try {
        const { q } = req.query;
        if (!q || q.length < 2) return res.json({ success: true, suggestions: [] });

        const userId = req.user.id;

        // Find distinct matching job titles
        const titles = await Job.findAll({
            where: { userId, title: { [Op.like]: `%${q}%` } },
            attributes: ['title'],
            group: ['title'],
            limit: 5
        });

        // Find distinct matching companies
        const companies = await Job.findAll({
            where: { userId, company: { [Op.like]: `%${q}%` } },
            attributes: ['company'],
            group: ['company'],
            limit: 5
        });

        const suggestions = [
            ...titles.map(t => ({ type: 'Role', value: t.title })),
            ...companies.map(c => ({ type: 'Company', value: c.company }))
        ];

        res.json({ success: true, suggestions });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
});

module.exports = router;
