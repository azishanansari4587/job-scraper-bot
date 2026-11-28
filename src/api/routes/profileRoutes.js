const express = require('express');
const { UserProfile, Resume } = require('../../models');
const { requireAuth } = require('../middleware/auth');
const { evaluateProfileCompleteness } = require('../../services/profileCompleteness');

const router = express.Router();

router.use(requireAuth);

// GET /api/profile
router.get('/', async (req, res) => {
    try {
        const [profile, resumes] = await Promise.all([
            UserProfile.findOne({ where: { userId: req.user.id } }),
            Resume.findAll({ where: { userId: req.user.id }, attributes: ['id', 'parsedText'] }),
        ]);
        const completeness = evaluateProfileCompleteness(profile, resumes);
        if (!profile) {
            return res.json({ completeness });
        }
        res.json({ ...profile.toJSON(), completeness });
    } catch (error) {
        console.error('Error fetching profile:', error);
        res.status(500).json({ error: 'Failed to fetch user profile' });
    }
});

// POST /api/profile
router.post('/', async (req, res) => {
    try {
        const profileData = { ...req.body };
        delete profileData.completeness;
        if (profileData.expectedSalary === '' || profileData.expectedSalary === undefined) {
            profileData.expectedSalary = null;
        }
        let profile = await UserProfile.findOne({ where: { userId: req.user.id } });

        if (profile) {
            await profile.update(profileData);
        } else {
            profileData.userId = req.user.id;
            profile = await UserProfile.create(profileData);
        }

        const resumes = await Resume.findAll({ where: { userId: req.user.id }, attributes: ['id', 'parsedText'] });
        const completeness = evaluateProfileCompleteness(profile, resumes);

        res.json({ message: 'Profile updated successfully', profile: { ...profile.toJSON(), completeness }, completeness });
    } catch (error) {
        console.error('Error updating profile:', error);
        res.status(500).json({ error: 'Failed to update user profile' });
    }
});

module.exports = router;
