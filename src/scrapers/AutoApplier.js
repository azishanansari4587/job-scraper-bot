const { Application } = require('../models');
const { prepareTailoredDocuments } = require('../api/services/resumeService');

/**
 * Prepare a tailored CV (PDF), cover letter, and draft application queue item.
 * Never simulates portal submission and never marks a job as applied prematurely.
 */
class AutoApplier {
    async prepareApplication(job, profile, options = {}) {
        const userId = options.userId || job.userId || profile.userId;
        const docs = await prepareTailoredDocuments(profile, job, { ...options, userId });

        const toEmail = job.contactEmail || job.email || null;

        let application = await Application.findOne({
            where: { userId, jobId: job.id },
        });

        const payload = {
            userId,
            jobId: job.id,
            toEmail,
            subject: docs.emailSubject,
            body: docs.coverLetter,
            attachmentPath: docs.pdfPath,
            status: application?.status === 'sent' ? 'sent' : 'draft',
            error: null,
        };

        if (application) {
            await application.update(payload);
        } else {
            application = await Application.create(payload);
        }

        return {
            success: true,
            applyMethod: toEmail ? 'email' : (job.applyUrl || job.jobLink ? 'portal' : 'unknown'),
            application,
            documents: {
                pdfPath: docs.pdfPath,
                coverLetter: docs.coverLetter,
                emailSubject: docs.emailSubject,
                coveredKeywords: docs.coveredKeywords,
                missingKeywords: docs.missingKeywords,
                selectedBaseResumeId: docs.selectedBaseResumeId,
                groundingReport: docs.groundingReport,
            },
        };
    }

    /** Backwards-compatible alias that ONLY prepares a draft, never fakes an apply. */
    async apply(job, profile, options = {}) {
        return await this.prepareApplication(job, profile, options);
    }
}

module.exports = new AutoApplier();
