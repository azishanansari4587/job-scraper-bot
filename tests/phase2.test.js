const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const searchTerms = require('../src/config/searchTerms');
const {
    normalizeLocation,
    normalizeSalary,
    normalizeExperience,
    computeDedupeHash,
    extractEmailsFromText,
    parsePostedDate,
} = require('../src/utils/normalizers');

const {
    detectBlockFromContent,
    mergeDetailWithBase,
    parseBaytListing,
    parseBaytDetail,
    parseGulfTalentListing,
    parseGulfTalentDetail,
    parseNaukriGulfListing,
    parseNaukriGulfDetail,
    parseFounditListing,
    parseFounditDetail,
    parseAkhtabootListing,
    parseAkhtabootDetail,
    parseLinkedInGuestListing,
    parseGlassdoorListing,
} = require('../src/scrapers/parsers');

const FIXTURES_DIR = path.join(__dirname, 'fixtures');
const readFix = (name) => fs.readFileSync(path.join(FIXTURES_DIR, name), 'utf8');

test('normalizers parse UAE emirates, GCC countries, AED salaries, experience, emails, and dedupe hashes', () => {
    assert.deepEqual(normalizeLocation('Business Bay, Dubai, UAE'), { country: 'UAE', emirate: 'Dubai', city: 'Dubai' });
    assert.deepEqual(normalizeLocation('Al Ain, Abu Dhabi'), { country: 'UAE', emirate: 'Abu Dhabi', city: 'Abu Dhabi' });
    assert.deepEqual(normalizeLocation('Sharjah, United Arab Emirates'), { country: 'UAE', emirate: 'Sharjah', city: 'Sharjah' });
    assert.deepEqual(normalizeLocation('Ras Al Khaimah'), { country: 'UAE', emirate: 'Ras Al Khaimah', city: 'Ras Al Khaimah' });
    assert.deepEqual(normalizeLocation('Riyadh, Saudi Arabia'), { country: 'Saudi Arabia', emirate: null, city: 'Riyadh' });
    assert.deepEqual(normalizeLocation('Doha, Qatar'), { country: 'Qatar', emirate: null, city: 'Doha' });

    const sal1 = normalizeSalary('AED 15,000 - 20,000 / month');
    assert.equal(sal1.salaryMin, 15000);
    assert.equal(sal1.salaryMax, 20000);
    assert.equal(sal1.salaryCurrency, 'AED');

    const salUsd = normalizeSalary('$60,000 - $72,000 / year');
    assert.equal(salUsd.salaryCurrency, 'AED');
    assert.equal(salUsd.salaryMin, Math.round((60000 / 12) * 3.67));
    assert.equal(salUsd.salaryMax, Math.round((72000 / 12) * 3.67));

    assert.deepEqual(normalizeExperience('3 - 5 years'), { experienceMin: 3, experienceMax: 5 });
    assert.deepEqual(normalizeExperience('6+ yrs'), { experienceMin: 6, experienceMax: null });

    const h1 = computeDedupeHash('Node.js Developer', 'Acme LLC', 'Dubai');
    const h2 = computeDedupeHash('node.js developer ', 'Acme  LLC', 'dubai');
    assert.equal(h1, h2);

    const emails = extractEmailsFromText('Send CV to careers@gulfcorp.ae or ignore noreply@gulfcorp.ae and icon@test.png');
    assert.deepEqual(emails, ['careers@gulfcorp.ae']);

    assert.equal(parsePostedDate('2 days ago', new Date('2026-11-28T00:00:00Z')), '2026-11-26');
});

test('searchTerms contains IT and Non-IT UAE/Gulf seed queries', () => {
    assert.equal(searchTerms.IT.includes('Full Stack Developer'), true);
    assert.equal(searchTerms.IT.includes('Node.js Developer'), true);
    assert.equal(searchTerms.NON_IT.includes('Export Sales'), true);
    assert.equal(searchTerms.NON_IT.includes('Procurement Officer'), true);
});

test('offline fixtures parse real jobs and details for working portals', () => {
    const baytJobs = parseBaytListing(readFix('Bayt.html'));
    assert.equal(baytJobs.length > 5, true);
    const baytDetail = parseBaytDetail(readFix('Bayt_detail.html'), baytJobs[1].link);
    assert.equal((baytDetail.description || '').length > 200, true);
    assert.equal(Boolean(baytDetail.company), true);

    const gtJobs = parseGulfTalentListing(readFix('GulfTalent.html'));
    assert.equal(gtJobs.length > 5, true);
    const gtDetail = parseGulfTalentDetail(readFix('GulfTalent_detail.html'), gtJobs[0].link);
    assert.equal((gtDetail.description || '').length > 200, true);
    assert.equal(Boolean(gtDetail.salary), true);

    const ngJobs = parseNaukriGulfListing(readFix('NaukriGulf.html'));
    assert.equal(ngJobs.length > 5, true);
    const ngDetail = parseNaukriGulfDetail(readFix('NaukriGulf_detail.html'), ngJobs[0].link);
    assert.equal((ngDetail.description || '').length > 200, true);

    const founditJobs = parseFounditListing(JSON.parse(readFix('Foundit_search.json')));
    assert.equal(founditJobs.length > 5, true);
    const founditDetail = parseFounditDetail(JSON.parse(readFix('Foundit_detail.json')), founditJobs[0].link);
    const mergedFoundit = mergeDetailWithBase(founditJobs[0], founditDetail, founditJobs[0].link);
    assert.equal((mergedFoundit.description || '').length > 100, true);

    const akhJobs = parseAkhtabootListing(readFix('Akhtaboot.html'));
    assert.equal(akhJobs.length >= 1, true);
    const akhDetail = parseAkhtabootDetail(readFix('Akhtaboot_detail.html'), akhJobs[0].link);
    assert.equal((akhDetail.description || '').length > 200, true);

    const liJobs = parseLinkedInGuestListing(readFix('LinkedIn_guest_list.html'));
    assert.equal(liJobs.length > 5, true);

    const gdJobs = parseGlassdoorListing(readFix('GlassdoorUAE.html'));
    assert.equal(gdJobs.length > 5, true);
});

test('block detector catches Cloudflare (IndeedUAE) and Incapsula (Dubizzle)', () => {
    const indeedBlock = detectBlockFromContent({ status: 403, html: readFix('IndeedUAE.html'), title: 'Just a moment...' });
    assert.match(indeedBlock, /Cloudflare|403/i);

    const dubizzleBlock = detectBlockFromContent({ status: 200, html: readFix('Dubizzle.html'), title: '' });
    assert.match(dubizzleBlock, /Incapsula/i);
});
