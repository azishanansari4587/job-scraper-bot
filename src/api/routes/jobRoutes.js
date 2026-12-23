const { Op } = require('sequelize');
const express = require('express');
const router = express.Router();
const { Job, ScraperRun, UserProfile, Resume } = require('../../models');
const { generateResumeForJob } = require('../services/resumeService');
const { analyzeJob } = require('../../services/jobAnalysisService');
const { getSkillGapForUser } = require('../../services/skillGapService');
const AutoApplier = require('../../scrapers/AutoApplier');
const { requireAuth } = require('../middleware/auth');
const config = require('../../config/env');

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
            emirate,
            city,
            category,
            subCategory,
            fitLevel,
            hideExperienced,
            walkIn,
            applyToday,
            hideAgency,
            salaryMin,
            salaryMax,
            experience,
            visaTag,
            hasEmail,
            hideHighScam,
            minMatchScore,
            sort = 'newest',
            dateRange,
        } = req.query;

        const where = { userId: req.user.id };
        const andConditions = [];

        if (platform) {
            where.platform = platform;
        }

        if (category && ['IT', 'NON_IT', 'UNKNOWN'].includes(category)) {
            where.category = category;
        }

        if (subCategory) {
            const subs = subCategory.split(',').map((s) => s.trim()).filter(Boolean);
            if (subs.length === 1) where.subCategory = subs[0];
            else if (subs.length > 1) where.subCategory = { [Op.in]: subs };
        }

        if (fitLevel) {
            const levels = fitLevel.split(',').map((f) => f.trim()).filter(Boolean);
            if (levels.length === 1) where.fitLevel = levels[0];
            else if (levels.length > 1) where.fitLevel = { [Op.in]: levels };
        } else if (hideExperienced === 'true') {
            where.fitLevel = { [Op.in]: ['FRESHER_FRIENDLY', 'JUNIOR'] };
        }

        if (walkIn === 'true') {
            where.walkIn = true;
        }

        if (applyToday === 'true') {
            where.applyToday = true;
        }

        if (hideAgency === 'true') {
            where.isAgency = false;
        }

        if (keyword) {
            andConditions.push({
                [Op.or]: [
                    { title: { [Op.like]: `%${keyword}%` } },
                    { company: { [Op.like]: `%${keyword}%` } },
                ],
            });
        }

        if (country) {
            andConditions.push({
                [Op.or]: [
                    { country: { [Op.like]: `%${country}%` } },
                    { location: { [Op.like]: `%${country}%` } },
                ],
            });
        }

        if (emirate) {
            andConditions.push({
                [Op.or]: [
                    { emirate: { [Op.like]: `%${emirate}%` } },
                    { location: { [Op.like]: `%${emirate}%` } },
                ],
            });
        }

        if (city) {
            andConditions.push({
                [Op.or]: [
                    { city: { [Op.like]: `%${city}%` } },
                    { location: { [Op.like]: `%${city}%` } },
                ],
            });
        }

        if (location) {
            const modes = location.split(',').map(c => c.trim()).filter(Boolean);
            if (modes.length === 1) {
                andConditions.push({ location: { [Op.like]: `%${modes[0]}%` } });
            } else if (modes.length > 1) {
                andConditions.push({ [Op.or]: modes.map(m => ({ location: { [Op.like]: `%${m}%` } })) });
            }
        }

        if (salaryMin && !Number.isNaN(parseInt(salaryMin, 10))) {
            const minVal = parseInt(salaryMin, 10);
            andConditions.push({
                [Op.or]: [
                    { salaryMax: { [Op.gte]: minVal } },
                    { salaryMin: { [Op.gte]: minVal } },
                ],
            });
        }

        if (salaryMax && !Number.isNaN(parseInt(salaryMax, 10))) {
            const maxVal = parseInt(salaryMax, 10);
            andConditions.push({
                [Op.or]: [
                    { salaryMin: { [Op.lte]: maxVal } },
                    { salaryMax: { [Op.lte]: maxVal } },
                ],
            });
        }

        if (experience) {
            const tiers = experience.split(',').map((e) => e.trim()).filter(Boolean);
            const expOr = [];
            for (const tier of tiers) {
                if (tier === 'Fresher') expOr.push({ experienceMin: { [Op.lte]: 2 } });
                if (tier === 'Mid') expOr.push({ [Op.and]: [{ experienceMin: { [Op.lte]: 5 } }, { [Op.or]: [{ experienceMax: { [Op.gte]: 3 } }, { experienceMax: null }] }] });
                if (tier === 'Senior') expOr.push({ [Op.or]: [{ experienceMin: { [Op.gte]: 6 } }, { experienceMax: { [Op.gte]: 6 } }] });
            }
            if (expOr.length > 0) andConditions.push({ [Op.or]: expOr });
        }

        if (visaTag) {
            andConditions.push({
                [Op.or]: [
                    { visaInfo: { [Op.like]: `%${visaTag}%` } },
                    { description: { [Op.like]: `%${visaTag}%` } },
                ],
            });
        }

        if (hasEmail === 'true') {
            andConditions.push({
                [Op.or]: [
                    { contactEmail: { [Op.ne]: null } },
                    { email: { [Op.ne]: null } },
                ],
            });
        }

        if (hideHighScam === 'true') {
            where.scamRisk = { [Op.ne]: 'high' };
        }

        if (minMatchScore && !Number.isNaN(parseInt(minMatchScore, 10)) && parseInt(minMatchScore, 10) > 0) {
            where.matchScore = { [Op.gte]: parseInt(minMatchScore, 10) };
        }

        if (andConditions.length > 0) {
            where[Op.and] = andConditions;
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
            : sort === 'highest_match'
                ? [['matchScore', 'DESC'], ['createdAt', 'DESC']]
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

/**
 * GET /api/jobs/skill-gap
 * Aggregate top 15 demanded skills from stored analyzed jobs against user's profile/resumes.
 */
router.get('/skill-gap', async (req, res) => {
    try {
        const includeExperienced = req.query.includeExperienced === 'true';
        const report = await getSkillGapForUser(req.user.id, { includeExperienced });
        res.json({ success: true, data: report });
    } catch (error) {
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
 * POST /api/jobs/:id/analyze
 * Analyze job fit against user profile and resumes + scam heuristics.
 */
router.post('/:id/analyze', async (req, res) => {
    try {
        const job = await Job.findOne({ where: { id: req.params.id, userId: req.user.id } });
        if (!job) {
            return res.status(404).json({ success: false, error: 'Job not found' });
        }
        const profile = await UserProfile.findOne({ where: { userId: req.user.id } });
        const resumes = await Resume.findAll({
            where: { userId: req.user.id },
            attributes: ['id', 'originalName', 'parsedText'],
        });
        const result = await analyzeJob(job, profile, resumes);
        res.json({ success: true, data: result, job });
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
 * POST /api/jobs/:id/prepare-application
 * Generate grounded tailored CV (PDF) + cover letter and queue as draft.
 */
router.post('/:id/prepare-application', async (req, res) => {
    try {
        const job = await Job.findOne({ where: { id: req.params.id, userId: { [Op.in]: [req.user.id, config.scheduler.ownerUserId] } } });
        // Shared-pool jobs flagged as likely scams are hidden from the portal and cannot be applied to by id either.
        if (!job || (job.userId !== req.user.id && job.scamRisk === 'high')) {
            return res.status(404).json({ success: false, error: 'Job not found' });
        }

        const profile = await UserProfile.findOne({ where: { userId: req.user.id } });
        if (!profile) {
            return res.status(400).json({ success: false, error: 'User profile not found. Please set it up first.' });
        }

        const result = await AutoApplier.prepareApplication(job, profile, { userId: req.user.id });
        res.json({ success: true, message: 'Application draft prepared', ...result });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
});

/**
 * PATCH /api/jobs/:id/status
 * Manually update a job status ('new' | 'applied' | 'interview' | 'rejected').
 */
router.patch('/:id/status', async (req, res) => {
    try {
        const { status } = req.body;
        if (!['new', 'applied', 'interview', 'rejected'].includes(status)) {
            return res.status(400).json({ success: false, error: 'Invalid status' });
        }
        const job = await Job.findOne({ where: { id: req.params.id, userId: req.user.id } });
        if (!job) {
            return res.status(404).json({ success: false, error: 'Job not found' });
        }
        await job.update({ status });
        res.json({ success: true, data: job });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
});

/**
 * POST /api/jobs/:id/apply
 * Prepares an application draft (never marks applied until actually emailed or marked manually).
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

        const result = await AutoApplier.prepareApplication(job, profile, { userId: req.user.id });

        res.json({
            success: result.success,
            message: result.applyMethod === 'email'
                ? 'Draft application prepared for review and send.'
                : 'CV and cover letter prepared. Apply via portal link.',
            data: result,
            job,
        });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
});

module.exports = router;
