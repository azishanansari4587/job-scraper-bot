const fs = require('fs');
const path = require('path');
const nodemailer = require('nodemailer');
const { Op } = require('sequelize');
const config = require('../config/env');
const { Application, Job } = require('../models');
const { escapeHtml } = require('../services/atsTemplate');

const MAX_ATTACHMENT_BYTES = 2 * 1024 * 1024; // 2 MB

function createSmtpTransport() {
    if (!config.email.user || !config.email.pass) {
        throw new Error('SMTP_USER and SMTP_PASS are required to send applications from your mailbox.');
    }
    return nodemailer.createTransport({
        host: config.email.host,
        port: config.email.port,
        secure: config.email.port === 465,
        auth: {
            user: config.email.user,
            pass: config.email.pass,
        },
    });
}

function getAutoSendDelayMs() {
    return Math.floor(60000 + Math.random() * 60000); // 60-120s
}

/**
 * Evaluate whether an application is eligible for AUTO_SEND under all safety rules.
 */
async function checkAutoSendEligibility(application, job, options = {}) {
    const mailerCfg = options.mailerConfig || config.mailer;
    if (!mailerCfg.autoSend) {
        return { allowed: false, reason: 'AUTO_SEND is disabled (manual approval required).' };
    }
    if (!application?.toEmail) {
        return { allowed: false, reason: 'No employer contact email in job posting.' };
    }
    if (!job || job.scamRisk !== 'low') {
        return { allowed: false, reason: `Job scamRisk is "${job?.scamRisk || 'unknown'}" (only "low" is eligible).` };
    }
    const minScore = mailerCfg.minScore ?? 70;
    if (typeof job.matchScore !== 'number' || job.matchScore < minScore) {
        return { allowed: false, reason: `Match score (${job.matchScore ?? 'N/A'}) is below threshold (${minScore}).` };
    }

    const userId = application.userId;
    const now = options.now || new Date();
    const oneDayAgo = new Date(now.getTime() - 24 * 60 * 60 * 1000);
    const sevenDaysAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);

    const checkDuplicateJob = options.checkDuplicateJob || (async () => {
        const existing = await Application.findOne({
            where: { userId, jobId: job.id, status: 'sent' },
        });
        return Boolean(existing);
    });
    if (await checkDuplicateJob()) {
        return { allowed: false, reason: 'Application already sent for this job.' };
    }

    const getDailySentCount = options.getDailySentCount || (async () => {
        return await Application.count({
            where: { userId, status: 'sent', sentAt: { [Op.gte]: oneDayAgo } },
        });
    });
    const sentToday = await getDailySentCount();
    const cap = mailerCfg.dailyCap ?? 15;
    if (sentToday >= cap) {
        return { allowed: false, reason: `Daily send cap reached (${sentToday}/${cap}).` };
    }

    const company = (job.company || '').trim();
    if (company && company.toLowerCase() !== 'unknown') {
        const hasRecentCompanySend = options.hasRecentCompanySend || (async () => {
            const recentSent = await Application.findAll({
                where: { userId, status: 'sent', sentAt: { [Op.gte]: sevenDaysAgo } },
                attributes: ['jobId'],
            });
            if (recentSent.length === 0) return false;
            const jobIds = recentSent.map((a) => a.jobId);
            const matchingCompany = await Job.findOne({
                where: {
                    id: { [Op.in]: jobIds },
                    company,
                },
            });
            return Boolean(matchingCompany);
        });

        if (await hasRecentCompanySend()) {
            return { allowed: false, reason: `Already emailed ${company} within the last 7 days.` };
        }
    }

    return { allowed: true, reason: 'Eligible for auto-send.' };
}

/**
 * Send an application email with attached PDF resume (or log in DRY_RUN mode).
 */
async function sendApplicationEmail(application, profile, options = {}) {
    if (!application?.toEmail) {
        throw new Error('Cannot send email: no contactEmail was found in the job posting.');
    }
    if (!application?.attachmentPath || !fs.existsSync(application.attachmentPath)) {
        throw new Error('Cannot send email: PDF attachment file does not exist.');
    }

    const stat = fs.statSync(application.attachmentPath);
    if (stat.size > MAX_ATTACHMENT_BYTES) {
        throw new Error(`Attachment exceeds 2 MB limit (${Math.round(stat.size / 1024)} KB).`);
    }

    const senderName = profile?.name || 'Candidate';
    const smtpUser = options.smtpUser || config.email.user;
    const replyTo = profile?.email || smtpUser;
    const subject = application.subject || 'Job Application';
    const plainBody = application.body || '';
    const htmlBody = `<div style="font-family: Arial, sans-serif; line-height: 1.5; white-space: pre-wrap;">${escapeHtml(plainBody)}</div>`;

    const dryRun = options.dryRun !== undefined ? options.dryRun : config.mailer.dryRun;

    const mailPayload = {
        from: `"${senderName.replace(/"/g, '')}" <${smtpUser || 'dry-run@localhost'}>`,
        replyTo,
        to: application.toEmail,
        subject,
        text: plainBody,
        html: htmlBody,
        attachments: [
            {
                filename: path.basename(application.attachmentPath),
                path: application.attachmentPath,
                contentType: 'application/pdf',
            },
        ],
    };

    if (dryRun) {
        console.log(`🧪 [DRY_RUN] Would send email -> to=${mailPayload.to}, subject="${mailPayload.subject}", attachment=${mailPayload.attachments[0].filename} (${stat.size} bytes)`);
        return {
            dryRun: true,
            messageId: `dry-run-${Date.now()}`,
            payloadPreview: {
                from: mailPayload.from,
                replyTo: mailPayload.replyTo,
                to: mailPayload.to,
                subject: mailPayload.subject,
                attachment: mailPayload.attachments[0].filename,
                attachmentBytes: stat.size,
            },
        };
    }

    const transporter = options.transporter || createSmtpTransport();
    const info = await transporter.sendMail(mailPayload);

    if (Array.isArray(info.rejected) && info.rejected.length > 0) {
        throw new Error(`SMTP rejected recipient(s): ${info.rejected.join(', ')}`);
    }

    return {
        dryRun: false,
        messageId: info.messageId || null,
        accepted: info.accepted || [],
    };
}

module.exports = {
    MAX_ATTACHMENT_BYTES,
    getAutoSendDelayMs,
    checkAutoSendEligibility,
    sendApplicationEmail,
};
