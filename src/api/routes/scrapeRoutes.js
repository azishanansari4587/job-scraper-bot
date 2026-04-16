const express = require('express');
const router = express.Router();
const ScraperManager = require('../../scrapers/ScraperManager');
const config = require('../../config/env');
const { requireAuth } = require('../middleware/auth');

const scraperManager = new ScraperManager();

router.use(requireAuth);

/**
 * POST /api/scrape
 * Trigger a manual scrape.
 * Body: { platform?, keyword?, location? }
 */
router.post('/', async (req, res) => {
    try {
        const {
            platform,
            keyword = config.scraper.defaultKeyword,
            location = config.scraper.defaultLocation,
        } = req.body;

        let jobs;
        if (platform) {
            jobs = await scraperManager.runSingle(platform, keyword, location, req.user.id);
        } else {
            jobs = await scraperManager.runAll(keyword, location, req.user.id);
        }

        res.json({
            success: true,
            message: `Scrape complete. ${jobs.length} new jobs saved.`,
            jobsCount: jobs.length,
        });
    } catch (error) {
        console.error('Scrape error:', error.message);
        res.status(500).json({ success: false, error: error.message });
    }
});

/**
 * POST /api/scrape/custom
 * Trigger a scrape on a custom website URL.
 * Body: { url }
 */
router.post('/custom', async (req, res) => {
    try {
        const { url } = req.body;
        if (!url) {
            return res.status(400).json({ success: false, error: 'URL is required' });
        }

        // Add protocol if missing
        let targetUrl = url;
        if (!/^https?:\/\//i.test(targetUrl)) {
            targetUrl = 'https://' + targetUrl;
        }

        const jobs = await scraperManager.runCustom(targetUrl, req.user.id);

        res.json({
            success: true,
            message: `Custom scrape complete. Found ${jobs.length} jobs.`,
            jobsCount: jobs.length,
        });
    } catch (error) {
        console.error('Custom scrape error:', error.message);
        res.status(500).json({ success: false, error: error.message });
    }
});

/**
 * GET /api/scrape/platforms
 * List available scraper platforms.
 */
router.get('/platforms', (req, res) => {
    res.json({
        success: true,
        platforms: scraperManager.getPlatforms(),
    });
});

module.exports = router;
