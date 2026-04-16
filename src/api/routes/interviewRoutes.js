const express = require('express');
const interviewAIService = require('../../services/interviewAIService');

const router = express.Router();

// Utility for generating short session IDs
const generateSessionId = () => Math.random().toString(36).substring(2, 10);

/**
 * POST /api/interview/start
 * Starts a new interview session and returns the first question
 */
router.post('/start', async (req, res) => {
    try {
        const { config, scrapedJob, userResume } = req.body;

        const sessionId = generateSessionId();

        const firstQuestionData = await interviewAIService.startSession(
            sessionId,
            config || {},
            scrapedJob,
            userResume
        );

        res.json({
            success: true,
            sessionId,
            ...firstQuestionData
        });
    } catch (error) {
        console.error('Error starting interview session:', error);
        res.status(500).json({ success: false, message: 'Server error starting interview', error: error.message });
    }
});

/**
 * POST /api/interview/chat
 * Submits the user's answer and gets the next dynamic question
 */
router.post('/chat', async (req, res) => {
    try {
        const { sessionId, answer } = req.body;

        if (!sessionId || !answer) {
            return res.status(400).json({ success: false, message: 'sessionId and answer are required' });
        }

        const nextQuestionData = await interviewAIService.handleUserAnswer(sessionId, answer);

        res.json({
            success: true,
            ...nextQuestionData
        });
    } catch (error) {
        console.error('Error during interview chat:', error);
        res.status(500).json({ success: false, message: 'Server error processing answer', error: error.message });
    }
});

/**
 * POST /api/interview/end
 * Ends the session and returns the final evaluation feedback
 */
router.post('/end', async (req, res) => {
    try {
        const { sessionId } = req.body;

        if (!sessionId) {
            return res.status(400).json({ success: false, message: 'sessionId is required' });
        }

        const finalEvaluation = await interviewAIService.endSession(sessionId);

        res.json({
            success: true,
            results: finalEvaluation
        });
    } catch (error) {
        console.error('Error ending interview:', error);
        res.status(500).json({ success: false, message: 'Server error generating feedback', error: error.message });
    }
});

module.exports = router;
