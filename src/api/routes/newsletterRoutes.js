const express = require('express');
const router = express.Router();
const Newsletter = require('../../models/Newsletter');

// POST /api/newsletter/subscribe
router.post('/subscribe', async (req, res) => {
    try {
        const { email } = req.body;

        if (!email || !email.trim()) {
            return res.status(400).json({
                success: false,
                error: 'Email is required.',
            });
        }

        // Basic email format check
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailRegex.test(email.trim())) {
            return res.status(400).json({
                success: false,
                error: 'Please enter a valid email address.',
            });
        }

        // Check for existing subscriber
        const existing = await Newsletter.findOne({ where: { email: email.trim().toLowerCase() } });
        if (existing) {
            return res.status(409).json({
                success: false,
                error: 'This email is already subscribed! 🎉',
            });
        }

        // Save new subscriber
        await Newsletter.create({ email: email.trim().toLowerCase() });

        // Get total subscriber count
        const count = await Newsletter.count();

        return res.status(201).json({
            success: true,
            message: 'Welcome aboard! You\'re now part of the ScrapeMind community. 🚀',
            subscriberCount: count,
        });
    } catch (error) {
        console.error('Newsletter subscribe error:', error);
        return res.status(500).json({
            success: false,
            error: 'Something went wrong. Please try again.',
        });
    }
});

// GET /api/newsletter/count
router.get('/count', async (req, res) => {
    try {
        const count = await Newsletter.count();
        res.json({ success: true, count });
    } catch (error) {
        res.status(500).json({ success: false, error: 'Failed to fetch count.' });
    }
});

module.exports = router;
