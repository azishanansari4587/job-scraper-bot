const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');

const {
    checkAutoSendEligibility,
    sendApplicationEmail,
    MAX_ATTACHMENT_BYTES,
} = require('../src/notifications/applicationMailer');

test('AUTO_SEND guards block when disabled, high scam risk, low match score, duplicate, daily cap, or 7-day company limit', async () => {
    const baseApp = { userId: 'u1', jobId: 10, toEmail: 'hr@acme.ae' };
    const baseJob = { id: 10, company: 'Acme LLC', scamRisk: 'low', matchScore: 85 };

    // 1. AUTO_SEND=false
    const rDisabled = await checkAutoSendEligibility(baseApp, baseJob, {
        mailerConfig: { autoSend: false, minScore: 70, dailyCap: 15 },
    });
    assert.equal(rDisabled.allowed, false);
    assert.match(rDisabled.reason, /AUTO_SEND is disabled/);

    // 2. scamRisk != low
    const rScam = await checkAutoSendEligibility(baseApp, { ...baseJob, scamRisk: 'high' }, {
        mailerConfig: { autoSend: true, minScore: 70, dailyCap: 15 },
    });
    assert.equal(rScam.allowed, false);
    assert.match(rScam.reason, /scamRisk/);

    // 3. matchScore below threshold
    const rLowScore = await checkAutoSendEligibility(baseApp, { ...baseJob, matchScore: 60 }, {
        mailerConfig: { autoSend: true, minScore: 70, dailyCap: 15 },
    });
    assert.equal(rLowScore.allowed, false);
    assert.match(rLowScore.reason, /below threshold/);

    // 4. Duplicate job
    const rDup = await checkAutoSendEligibility(baseApp, baseJob, {
        mailerConfig: { autoSend: true, minScore: 70, dailyCap: 15 },
        checkDuplicateJob: async () => true,
    });
    assert.equal(rDup.allowed, false);
    assert.match(rDup.reason, /already sent/i);

    // 5. Daily cap reached
    const rCap = await checkAutoSendEligibility(baseApp, baseJob, {
        mailerConfig: { autoSend: true, minScore: 70, dailyCap: 15 },
        checkDuplicateJob: async () => false,
        getDailySentCount: async () => 15,
    });
    assert.equal(rCap.allowed, false);
    assert.match(rCap.reason, /Daily send cap/i);

    // 6. Per-company 7-day limit
    const rCompany = await checkAutoSendEligibility(baseApp, baseJob, {
        mailerConfig: { autoSend: true, minScore: 70, dailyCap: 15 },
        checkDuplicateJob: async () => false,
        getDailySentCount: async () => 2,
        hasRecentCompanySend: async () => true,
    });
    assert.equal(rCompany.allowed, false);
    assert.match(rCompany.reason, /7 days/);

    // 7. All guards pass
    const rOk = await checkAutoSendEligibility(baseApp, baseJob, {
        mailerConfig: { autoSend: true, minScore: 70, dailyCap: 15 },
        checkDuplicateJob: async () => false,
        getDailySentCount: async () => 2,
        hasRecentCompanySend: async () => false,
    });
    assert.equal(rOk.allowed, true);
});

test('sendApplicationEmail enforces email presence, <2MB attachment, DRY_RUN, HTML escaping, and SMTP error handling', async () => {
    const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'mailer-test-'));
    try {
        const pdfPath = path.join(tmpDir, 'resume.pdf');
        fs.writeFileSync(pdfPath, '%PDF-1.4\nhello');

        await assert.rejects(
            () => sendApplicationEmail({ toEmail: null, attachmentPath: pdfPath }, { name: 'Zishan' }),
            /no contactEmail/
        );

        const bigPdf = path.join(tmpDir, 'big.pdf');
        fs.writeFileSync(bigPdf, Buffer.alloc(MAX_ATTACHMENT_BYTES + 10));
        await assert.rejects(
            () => sendApplicationEmail({ toEmail: 'hr@co.ae', attachmentPath: bigPdf }, { name: 'Zishan' }),
            /exceeds 2 MB/
        );

        const dryRes = await sendApplicationEmail(
            { toEmail: 'hr@co.ae', subject: 'Role', body: 'Hello <script>', attachmentPath: pdfPath },
            { name: 'Zishan', email: 'z@gmail.com' },
            { dryRun: true, smtpUser: 'z@gmail.com' }
        );
        assert.equal(dryRes.dryRun, true);
        assert.equal(dryRes.payloadPreview.to, 'hr@co.ae');

        let sentPayload = null;
        const okRes = await sendApplicationEmail(
            { toEmail: 'hr@co.ae', subject: 'Application', body: 'Body <script>alert(1)</script>', attachmentPath: pdfPath },
            { name: 'Zishan Ansari', email: 'z@gmail.com' },
            {
                dryRun: false,
                smtpUser: 'z@gmail.com',
                transporter: {
                    async sendMail(p) {
                        sentPayload = p;
                        return { messageId: '<msg-1@gmail.com>', accepted: ['hr@co.ae'], rejected: [] };
                    },
                },
            }
        );
        assert.equal(okRes.dryRun, false);
        assert.equal(okRes.messageId, '<msg-1@gmail.com>');
        assert.equal(sentPayload.replyTo, 'z@gmail.com');
        assert.equal(sentPayload.html.includes('<script>'), false);
        assert.equal(sentPayload.attachments[0].filename, 'resume.pdf');

        await assert.rejects(
            () => sendApplicationEmail(
                { toEmail: 'bad@co.ae', subject: 'App', body: 'Hi', attachmentPath: pdfPath },
                { name: 'Zishan', email: 'z@gmail.com' },
                {
                    dryRun: false,
                    smtpUser: 'z@gmail.com',
                    transporter: {
                        async sendMail() {
                            return { messageId: 'x', rejected: ['bad@co.ae'] };
                        },
                    },
                }
            ),
            /SMTP rejected recipient/
        );
    } finally {
        fs.rmSync(tmpDir, { recursive: true, force: true });
    }
});
