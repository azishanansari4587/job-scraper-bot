const express = require('express');
const fs = require('fs');
const path = require('path');
const router = express.Router();
const { Application, Job, UserProfile } = require('../../models');
const { Op } = require('sequelize');
const config = require('../../config/env');
const { requireAuth } = require('../middleware/auth');
const { sendApplicationEmail } = require('../../notifications/applicationMailer');

router.use(requireAuth);

// GET /api/applications — List all application queue items with job info
router.get('/', async (req, res) => {
    try {
        const apps = await Application.findAll({
            where: { userId: req.user.id },
            order: [['updated_at', 'DESC']],
        });

        const jobIds = [...new Set(apps.map((a) => a.jobId))];
        const jobs = jobIds.length
            ? await Job.findAll({ where: { id: jobIds, userId: { [Op.in]: [req.user.id, config.scheduler.ownerUserId] } } })
            : [];
        const jobMap = new Map(jobs.map((j) => [j.id, j]));

        const enriched = apps.map((a) => ({
            ...a.toJSON(),
            job: jobMap.get(a.jobId) || null,
        }));

        res.json({ success: true, data: enriched });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
});

// GET /api/applications/:id/pdf — Stream generated PDF safely
router.get('/:id/pdf', async (req, res) => {
    try {
        const app = await Application.findOne({ where: { id: req.params.id, userId: req.user.id } });
        if (!app || !app.attachmentPath) {
            return res.status(404).json({ success: false, error: 'Generated PDF not found' });
        }

        const resolved = path.resolve(app.attachmentPath);
        const allowedBase = path.resolve(process.cwd(), 'data', 'generated');
        if (!resolved.startsWith(allowedBase) || !fs.existsSync(resolved)) {
            return res.status(404).json({ success: false, error: 'PDF file unavailable on disk' });
        }

        res.setHeader('Content-Type', 'application/pdf');
        res.setHeader('Content-Disposition', `inline; filename="${path.basename(resolved)}"`);
        fs.createReadStream(resolved).pipe(res);
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
});

// POST /api/applications/:id/approve-and-send — Review-and-approve mailbox send
router.post('/:id/approve-and-send', async (req, res) => {
    try {
        const application = await Application.findOne({ where: { id: req.params.id, userId: req.user.id } });
        if (!application) {
            return res.status(404).json({ success: false, error: 'Application not found' });
        }
        if (application.status === 'sent') {
            return res.status(409).json({ success: false, error: 'Application has already been sent.' });
        }

        const job = await Job.findOne({ where: { id: application.jobId, userId: { [Op.in]: [req.user.id, config.scheduler.ownerUserId] } } });
        if (!job) {
            return res.status(404).json({ success: false, error: 'Associated job not found' });
        }

        // Allow reviewing/editing subject or body before sending; never allow fabricating a non-posting toEmail
        if (req.body?.subject) application.subject = String(req.body.subject).slice(0, 500);
        if (req.body?.body) application.body = String(req.body.body);

        const postingEmail = job.contactEmail || job.email;
        if (!postingEmail) {
            return res.status(400).json({
                success: false,
                error: 'No contact email was found in this job posting. Use the portal apply link instead.',
            });
        }
        application.toEmail = postingEmail;
        application.approvedAt = new Date();
        application.status = 'approved';
        await application.save();

        const profile = await UserProfile.findOne({ where: { userId: req.user.id } });

        try {
            const sendResult = await sendApplicationEmail(application, profile);
            if (sendResult.dryRun) {
                await application.update({
                    status: 'draft',
                    error: 'DRY_RUN=true: email logged without sending',
                });
                return res.json({
                    success: true,
                    dryRun: true,
                    message: 'DRY_RUN=true is enabled; email logged without sending.',
                    data: application,
                    preview: sendResult.payloadPreview,
                });
            }

            await application.update({
                status: 'sent',
                sentAt: new Date(),
                messageId: sendResult.messageId,
                error: null,
            });
            if (job.userId === req.user.id) await job.update({ status: 'applied', autoApplied: false });

            return res.json({
                success: true,
                dryRun: false,
                message: `Application sent to ${application.toEmail}`,
                data: application,
                job,
            });
        } catch (smtpErr) {
            await application.update({
                status: 'failed',
                error: smtpErr.message,
            });
            return res.status(502).json({
                success: false,
                error: `Email delivery failed: ${smtpErr.message}`,
                data: application,
            });
        }
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
});

// POST /api/applications/:id/skip — Skip an application draft
router.post('/:id/skip', async (req, res) => {
    try {
        const application = await Application.findOne({ where: { id: req.params.id, userId: req.user.id } });
        if (!application) {
            return res.status(404).json({ success: false, error: 'Application not found' });
        }
        await application.update({ status: 'skipped' });
        res.json({ success: true, data: application });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
});

module.exports = router;
