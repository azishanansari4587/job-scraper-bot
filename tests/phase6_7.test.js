const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const EmailNotifier = require('../src/notifications/emailNotifier');
const { getZonedTimeParts } = require('../src/scheduler');

test('scheduler converts UTC timestamp to Asia/Dubai time and weekday accurately', () => {
    // 2026-11-28T20:15:00Z is 2026-11-29 00:15 in Asia/Dubai (UTC+4 -> Sunday)
    const utcDate = new Date('2026-11-28T20:15:00.000Z');
    const parts = getZonedTimeParts(utcDate, 'Asia/Dubai');
    assert.equal(parts.currentTime, '00:15');
    assert.equal(parts.currentDay, 'sun');
});

test('gulf digest groups IT and Non-IT jobs, formats AED salary, escapes HTML, and excludes high scamRisk', () => {
    const notifier = new EmailNotifier();
    const html = notifier.buildGulfDigestHTML([
        {
            title: 'Node.js Developer',
            company: 'Careem',
            emirate: 'Dubai',
            category: 'IT',
            salaryMin: 18000,
            salaryMax: 24000,
            matchScore: 88,
            scamRisk: 'low',
            jobLink: 'https://example.com/1',
        },
        {
            title: 'Export Sales Executive',
            company: 'Al Maya',
            emirate: 'Sharjah',
            category: 'NON_IT',
            salaryMin: 9000,
            salaryMax: 12000,
            matchScore: 76,
            scamRisk: 'low',
            jobLink: 'https://example.com/2',
        },
        {
            title: 'SCAM_JOB_DO_NOT_INCLUDE <script>',
            company: 'Fake Co',
            emirate: 'Dubai',
            category: 'NON_IT',
            scamRisk: 'high',
            jobLink: 'https://example.com/3',
        },
    ], 'Gulf Search');

    assert.equal(html.includes('Top IT Matches (1)'), true);
    assert.equal(html.includes('Top Non-IT Matches (1)'), true);
    assert.equal(html.includes('18,000–24,000 AED/mo'), true);
    assert.equal(html.includes('SCAM_JOB_DO_NOT_INCLUDE'), false);
    assert.equal(html.includes('<script>'), false);
});

test('dashboard AdvancedFilters includes UAE emirates, GCC countries, IT/Non-IT tabs, and live matchScore filter', () => {
    const af = fs.readFileSync(path.join(__dirname, '../dashboard/src/components/AdvancedFilters.jsx'), 'utf8');
    assert.equal(af.includes('Ras Al Khaimah'), true);
    assert.equal(af.includes('Umm Al Quwain'), true);
    assert.equal(af.includes('Saudi Arabia'), true);
    assert.equal(af.includes('NON_IT'), true);
    assert.equal(af.includes('minMatchScore'), true);
    assert.equal(af.includes('hideHighScam'), true);
});
