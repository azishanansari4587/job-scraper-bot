const express = require('express');
const { UserProfile } = require('../../models');

const router = express.Router();

// GET /api/profile
// Fetch the single user profile (assumes single-user system for now)
router.get('/', async (req, res) => {
    try {
        let profile = await UserProfile.findOne();
        if (!profile) {
            // Return empty skeleton
            return res.json({});
        }
        res.json(profile);
    } catch (error) {
        console.error('Error fetching profile:', error);
        res.status(500).json({ error: 'Failed to fetch user profile' });
    }
});

// POST /api/profile
// Create or update the user profile
router.post('/', async (req, res) => {
    try {
        const profileData = req.body;
        let profile = await UserProfile.findOne();

        if (profile) {
            await profile.update(profileData);
        } else {
            profile = await UserProfile.create(profileData);
        }

        res.json({ message: 'Profile updated successfully', profile });
    } catch (error) {
        console.error('Error updating profile:', error);
        res.status(500).json({ error: 'Failed to update user profile' });
    }
});

module.exports = router;
