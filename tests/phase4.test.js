const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const { renderAtsHtml } = require('../src/services/atsTemplate');
const { buildSourceText, verifyResumeGrounding } = require('../src/services/resumeGrounding');
const { prepareTailoredDocuments, buildGeneratedPdfPath } = require('../src/api/services/resumeService');

test('atsTemplate HTML-escapes all user fields and renders single-column structure', () => {
    const html = renderAtsHtml(
        {
            name: 'Zishan <script>alert(1)</script>',
            email: 'z@example.com',
            location: 'Dubai, UAE',
        },
        {
            summary: 'Node.js & React dev',
            skills: ['Node.js', 'MySQL'],
            experience: [{ title: 'Software Engineer', company: 'Acme <Corp>', dates: '2022 - 2025', bullets: ['Built APIs'] }],
            education: [{ degree: 'B.Tech', institution: 'XYZ University', dates: '2021' }],
        }
    );
    assert.equal(html.includes('<script>'), false);
    assert.equal(html.includes('&lt;script&gt;'), true);
    assert.equal(html.includes('Acme &lt;Corp&gt;'), true);
    assert.equal(html.includes('<table'), false);
});

test('resumeGrounding rejects invented companies, metrics, dates, and tools', () => {
    const source = buildSourceText({
        name: 'Zishan Ansari',
        skills: 'Node.js, React, MySQL',
        experience: 'Full Stack Developer at WebCraft Studio (2022 - 2025)\nBuilt REST APIs for 12 clients.',
        education: 'B.Sc. Computer Science - Mumbai University (2021)',
    });

    const badResume = {
        summary: 'Delivered 95% cost reduction.',
        skills: ['Node.js', 'Kubernetes'],
        experience: [
            {
                title: 'Principal Architect',
                company: 'Google LLC',
                dates: '2020 - 2026',
                bullets: ['Scaled system to 5000000 users'],
            },
        ],
        education: [{ degree: 'PhD AI', institution: 'MIT', dates: '2024' }],
    };

    const report = verifyResumeGrounding(badResume, source);
    assert.equal(report.grounded, false);
    assert.equal(report.violations.some((v) => v.includes('Kubernetes')), true);
    assert.equal(report.violations.some((v) => v.includes('Google LLC')), true);
    assert.equal(report.violations.some((v) => v.includes('95')), true);
    assert.equal(report.violations.some((v) => v.includes('PhD AI')), true);
});

test('prepareTailoredDocuments retries once on ungrounded draft and succeeds on grounded draft, or fails cleanly', async () => {
    const profile = {
        userId: 'user_123',
        name: 'Zishan Ansari',
        email: 'z@example.com',
        phone: '+971 50 111 2222',
        location: 'Dubai, UAE',
        title: 'Full Stack Developer',
        skills: 'Node.js, React, MySQL, Express',
        experience: 'Full Stack Developer at BlueWave Tech (2022 - 2025)\nBuilt 15 REST APIs using Node.js and MySQL.',
        education: 'B.Sc. Computer Science - University of Mumbai (2021)',
    };
    const job = {
        id: 42,
        userId: 'user_123',
        title: 'Backend Developer',
        company: 'Dubai Digital',
        description: 'Looking for Node.js, MySQL, and Kubernetes developer.',
    };

    let attempts = 0;
    const result = await prepareTailoredDocuments(profile, job, {
        skipPdf: true,
        baseResumes: [],
        customCaller: async () => {
            attempts++;
            if (attempts === 1) {
                return JSON.stringify({
                    resume: {
                        summary: 'Experienced Node.js developer.',
                        skills: ['Node.js', 'Kubernetes'], // Kubernetes not in source!
                        experience: [{ title: 'Full Stack Developer', company: 'BlueWave Tech', dates: '2022 - 2025', bullets: ['Built 15 REST APIs'] }],
                        projects: [],
                        education: [{ degree: 'B.Sc. Computer Science', institution: 'University of Mumbai', dates: '2021' }],
                    },
                    coverLetter: 'Dear Hiring Team, I am excited to apply.',
                    emailSubject: 'Application for Backend Developer - Zishan Ansari',
                    coveredKeywords: ['Node.js', 'MySQL'],
                    missingKeywords: ['Kubernetes'],
                });
            }
            return JSON.stringify({
                resume: {
                    summary: 'Full Stack Developer skilled in Node.js and MySQL.',
                    skills: ['Node.js', 'MySQL', 'Express'],
                    experience: [{ title: 'Full Stack Developer', company: 'BlueWave Tech', dates: '2022 - 2025', bullets: ['Built 15 REST APIs using Node.js and MySQL'] }],
                    projects: [],
                    education: [{ degree: 'B.Sc. Computer Science', institution: 'University of Mumbai', dates: '2021' }],
                },
                coverLetter: 'Dear Hiring Team, I built 15 REST APIs at BlueWave Tech using Node.js and MySQL.',
                emailSubject: 'Application for Backend Developer - Zishan Ansari',
                coveredKeywords: ['Node.js', 'MySQL'],
                missingKeywords: ['Kubernetes'],
            });
        },
    });

    assert.equal(attempts, 2);
    assert.equal(result.groundingReport.grounded, true);
    assert.deepEqual(result.missingKeywords, ['Kubernetes']);
    assert.equal(result.pdfPath.includes(path.join('data', 'generated', 'user_123', '42')), true);
    assert.equal(path.basename(result.pdfPath), 'Zishan_Ansari_Backend_Developer_Dubai_Digital.pdf');

    await assert.rejects(
        () => prepareTailoredDocuments(profile, job, {
            skipPdf: true,
            baseResumes: [],
            customCaller: async () => JSON.stringify({
                resume: {
                    summary: 'Built 999 microservices.',
                    skills: ['Rust'],
                    experience: [{ title: 'CTO', company: 'Invented Inc', dates: '2019', bullets: [] }],
                    education: [],
                },
                coverLetter: 'Hi',
                emailSubject: 'Sub',
            }),
        }),
        /Resume grounding failed after retry/
    );
});
