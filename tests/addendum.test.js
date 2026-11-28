const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const { parseGulfJobFairListing, parseGulfJobFairDetail } = require('../src/scrapers/parsers');
const { extractVisaTag, extractWalkIn, detectRecruitmentAgency } = require('../src/utils/normalizers');
const { classifyFresherFitByRules } = require('../src/config/taxonomy');
const { evaluateProfileCompleteness } = require('../src/services/profileCompleteness');
const { prepareTailoredDocuments } = require('../src/api/services/resumeService');
const { buildSkillGapReport } = require('../src/services/skillGapService');
const TelegramNotifier = require('../src/notifications/telegramNotifier');
const jobRoutes = require('../src/api/routes/jobRoutes');

const FIXTURES_DIR = path.join(__dirname, 'fixtures');
const readFix = (name) => fs.readFileSync(path.join(FIXTURES_DIR, name), 'utf8');

test('GulfJobFair offline fixture parses listings and detail JSON-LD', () => {
    const jobs = parseGulfJobFairListing(readFix('GulfJobFair.html'));
    assert.equal(jobs.length >= 5, true);
    const detail = parseGulfJobFairDetail(readFix('GulfJobFair_detail.html'), 'https://gulfjobfair.com/job/front-desk-administrator/');
    assert.equal((detail.description || '').length > 100, true);
    assert.match(detail.description, /freshers may also apply/i);
});

test('UAE fresher signals extract visaInfo, walkIn, isAgency, and fitLevel', () => {
    assert.equal(extractVisaTag('Employment visa provided by company'), 'VISA_PROVIDED');
    assert.equal(extractVisaTag('UAE residents only may apply'), 'UAE_RESIDENTS_ONLY');
    assert.equal(extractVisaTag('Candidate on own visa / transferable visa preferred'), 'TRANSFERABLE_VISA');
    assert.equal(extractVisaTag('Great opportunity in Dubai'), 'UNSPECIFIED');

    const wi = extractWalkIn(
        'Walk In Interview In GISCO | 29 November 2026',
        'Date: 29 November 2026\nTime: 9:00 AM to 3:00 PM\nVenue: Mussafah M40, Abu Dhabi'
    );
    assert.equal(wi.walkIn, true);
    assert.match(wi.walkInDetails, /Mussafah/i);

    assert.equal(detectRecruitmentAgency('EFS Staffing Solutions'), true);
    assert.equal(detectRecruitmentAgency('Al Jazeera International Catering', 'Direct employer hiring'), false);

    assert.equal(classifyFresherFitByRules({ title: 'IT Support Trainee', description: 'Freshers welcome, 0-1 years' }).fitLevel, 'FRESHER_FRIENDLY');
    assert.equal(classifyFresherFitByRules({ title: 'Junior Web Developer', description: '1-2 years experience' }).fitLevel, 'JUNIOR');
    assert.equal(classifyFresherFitByRules({ title: 'Senior Backend Engineer', description: '5+ years required' }).fitLevel, 'EXPERIENCED');
});

test('profileCompleteness gate blocks CV generation on empty or thin profile', async () => {
    const thinCheck = evaluateProfileCompleteness({ name: 'Zishan', email: 'z@example.com', skills: 'Node.js' }, []);
    assert.equal(thinCheck.completeForCv, false);
    assert.equal(thinCheck.missingRequired.some((m) => m.includes('education')), true);

    await assert.rejects(
        () => prepareTailoredDocuments({ name: 'Zishan', email: 'z@example.com' }, { id: 1, title: 'Web Dev' }, { baseResumes: [], skipPdf: true }),
        /Profile incomplete for CV generation/
    );
});

test('buildSkillGapReport aggregates top 15 skills from stored jobs accurately', () => {
    const jobs = [
        {
            title: 'IT Support',
            matchReason: JSON.stringify({
                requiredSkills: ['Active Directory', 'Windows 11', 'Ticketing'],
                matchedSkills: ['Windows 11'],
                missingSkills: ['Active Directory', 'Ticketing'],
            }),
        },
        {
            title: 'Junior Helpdesk',
            matchReason: JSON.stringify({
                requiredSkills: ['Active Directory', 'Networking'],
                matchedSkills: ['Networking'],
                missingSkills: ['Active Directory'],
            }),
        },
    ];
    const report = buildSkillGapReport(jobs, { skills: 'Windows 11, Networking, React' }, []);
    assert.equal(report.analyzedJobsCount, 2);
    assert.equal(report.topSkills[0].skill, 'Active Directory');
    assert.equal(report.topSkills[0].jobCount, 2);
    assert.equal(report.topSkills[0].hasSkill, false);
    assert.equal(report.topSkills.find((s) => s.skill === 'Windows 11').hasSkill, true);
});

test('Apply today single Telegram alert fires in DRY_RUN and skill-gap route precedes /:id', async () => {
    const tg = new TelegramNotifier();
    const res = await tg.sendApplyTodayAlert([
        {
            title: 'IT Support Trainee',
            company: 'ServeU',
            emirate: 'Dubai',
            matchScore: 82,
            fitLevel: 'FRESHER_FRIENDLY',
            walkIn: true,
            applyToday: true,
            scamRisk: 'low',
            jobLink: 'https://gulfjobfair.com/job/1',
        },
    ], { dryRun: true });

    assert.equal(res.dryRun, true);
    assert.equal(res.count, 1);
    assert.match(res.message, /Apply Today/);
    assert.match(res.message, /IT Support Trainee/);

    const getPaths = jobRoutes.stack
        .filter((l) => l.route && l.route.methods.get)
        .map((l) => l.route.path);
    assert.equal(getPaths.indexOf('/skill-gap') < getPaths.indexOf('/:id'), true);

    const dashSrc = fs.readFileSync(path.join(__dirname, '../dashboard/src/Dashboard.jsx'), 'utf8');
    assert.equal(dashSrc.includes('hideExperienced: true'), true);
    assert.equal(dashSrc.includes('SkillGapPage'), true);
});

test('analyzeJob falls back cleanly to deterministic UAE skill extraction when LLM fails (e.g. 429 quota)', async () => {
    const { analyzeJob } = require('../src/services/jobAnalysisService');
    const res = await analyzeJob(
        {
            id: 500,
            title: 'IT Support Trainee',
            company: 'Dubai Corp',
            category: 'IT',
            subCategory: 'IT_SUPPORT',
            fitLevel: 'FRESHER_FRIENDLY',
            visaInfo: 'VISA_PROVIDED',
            postedAtDate: new Date().toISOString().slice(0, 10),
            description: 'Looking for IT Support with Windows 11, Active Directory, Networking, and Ticketing skills.',
        },
        {
            targetRoleGroups: 'IT_SUPPORT',
            visaStatus: 'In India',
            skills: 'Windows 11, Networking, Troubleshooting',
        },
        [],
        {
            customCaller: async () => {
                throw new Error('429 Too Many Requests');
            },
        }
    );
    assert.equal(res.analysis.matchedSkills.includes('Windows 11'), true);
    assert.equal(res.analysis.missingSkills.includes('Active Directory'), true);
    assert.equal(res.matchScore >= 65, true);
    assert.equal(res.applyToday, true);
});
