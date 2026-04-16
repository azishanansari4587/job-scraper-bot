const express = require('express');
const router = express.Router();
const { Schedule } = require('../../models');
const { requireAuth } = require('../middleware/auth');

// Apply auth to all schedule routes
router.use(requireAuth);

// GET /api/schedules — List all schedules
router.get('/', async (req, res) => {
    try {
        const schedules = await Schedule.findAll({
            where: { userId: req.user.id },
            order: [['created_at', 'DESC']]
        });
        res.json({ success: true, data: schedules });
    } catch (err) {
        console.error('Error fetching schedules:', err.message);
        res.status(500).json({ success: false, error: 'Failed to fetch schedules' });
    }
});

// POST /api/schedules — Create a new schedule
router.post('/', async (req, res) => {
    try {
        const { keyword, location, platform, cronTime, cronDays, email } = req.body;
        if (!keyword || !cronTime || !email) {
            return res.status(400).json({ success: false, error: 'keyword, cronTime, and email are required' });
        }
        const schedule = await Schedule.create({
            userId: req.user.id,
            keyword,
            location: location || 'Remote',
            platform: platform || 'all',
            cronTime,
            cronDays: cronDays || 'mon,tue,wed,thu,fri',
            email,
            isActive: true,
        });
        res.json({ success: true, data: schedule, message: 'Schedule created!' });
    } catch (err) {
        console.error('Error creating schedule:', err.message);
        res.status(500).json({ success: false, error: 'Failed to create schedule' });
    }
});

// PUT /api/schedules/:id — Update a schedule
router.put('/:id', async (req, res) => {
    try {
        const schedule = await Schedule.findOne({ where: { id: req.params.id, userId: req.user.id } });
        if (!schedule) return res.status(404).json({ success: false, error: 'Schedule not found' });

        const { keyword, location, platform, cronTime, cronDays, email, isActive } = req.body;
        await schedule.update({
            ...(keyword !== undefined && { keyword }),
            ...(location !== undefined && { location }),
            ...(platform !== undefined && { platform }),
            ...(cronTime !== undefined && { cronTime }),
            ...(cronDays !== undefined && { cronDays }),
            ...(email !== undefined && { email }),
            ...(isActive !== undefined && { isActive }),
        });
        res.json({ success: true, data: schedule, message: 'Schedule updated!' });
    } catch (err) {
        console.error('Error updating schedule:', err.message);
        res.status(500).json({ success: false, error: 'Failed to update schedule' });
    }
});

// DELETE /api/schedules/:id — Delete a schedule
router.delete('/:id', async (req, res) => {
    try {
        const schedule = await Schedule.findOne({ where: { id: req.params.id, userId: req.user.id } });
        if (!schedule) return res.status(404).json({ success: false, error: 'Schedule not found' });
        await schedule.destroy();
        res.json({ success: true, message: 'Schedule deleted!' });
    } catch (err) {
        console.error('Error deleting schedule:', err.message);
        res.status(500).json({ success: false, error: 'Failed to delete schedule' });
    }
});

module.exports = router;
