const test = require('node:test');
const assert = require('node:assert/strict');

const { classifyJobByRules, classifyJob, titleClassificationCache } = require('../src/config/taxonomy');
const { evaluateScamRules, analyzeJob } = require('../src/services/jobAnalysisService');

test('taxonomy classifies IT and Non-IT jobs deterministically and caches LLM fallback for UNKNOWN titles', async () => {
    titleClassificationCache.clear();

    const r1 = classifyJobByRules({ title: 'Senior Node.js Backend Developer', description: 'Express, PostgreSQL' });
    assert.equal(r1.category, 'IT');
    assert.equal(r1.subCategory, 'WEB');

    const r1Support = classifyJobByRules({ title: 'IT Support Technician', description: 'Helpdesk, Active Directory, troubleshooting' });
    assert.equal(r1Support.category, 'IT');
    assert.equal(r1Support.subCategory, 'IT_SUPPORT');

    const r2 = classifyJobByRules({ title: 'Export Sales Executive - Garments', description: 'Textile buyer coordination' });
    assert.equal(r2.category, 'NON_IT');
    assert.equal(r2.subCategory, 'NON_IT');

    const r3 = classifyJobByRules({ title: 'Procurement Officer', description: 'Vendor sourcing and supply chain' });
    assert.equal(r3.category, 'NON_IT');
    assert.equal(r3.subCategory, 'NON_IT');

    const r4 = classifyJobByRules({ title: 'Mystery Unicorn Wrangler', description: 'Something completely unusual' });
    assert.equal(r4.category, 'UNKNOWN');

    let llmCalls = 0;
    const mockCaller = async () => {
        llmCalls++;
        return '{"category":"NON_IT","subCategory":"OTHER"}';
    };

    const first = await classifyJob({ title: 'Mystery Unicorn Wrangler', description: '' }, { customCaller: mockCaller });
    const second = await classifyJob({ title: 'Mystery Unicorn Wrangler', description: '' }, { customCaller: mockCaller });
    assert.equal(llmCalls, 1);
    assert.equal(first.category, 'NON_IT');
    assert.equal(second.source, 'cache');
});

test('scam heuristics flag fee requests, visa processing fee, free webmail big-brand spoof, and WhatsApp-only', () => {
    const feeJob = evaluateScamRules({
        title: 'Admin Clerk',
        company: 'Fast Hire',
        description: 'Candidates must pay a registration fee and visa processing fee of 500 AED.',
    });
    assert.equal(feeJob.scamRisk, 'high');
    assert.equal(feeJob.scamReasons.length >= 2, true);

    const spoofJob = evaluateScamRules({
        title: 'Driver',
        company: 'Emirates Group',
        contactEmail: 'hr.emirates.jobs99@gmail.com',
        description: 'Send passport copy today.',
    });
    assert.equal(spoofJob.scamRisk, 'high');

    const waJob = evaluateScamRules({
        title: 'Sales Assistant',
        company: 'Dubai Retail Co',
        description: 'Send CV on WhatsApp +971501234567.',
    });
    assert.equal(waJob.scamRisk, 'medium');

    const cleanJob = evaluateScamRules({
        title: 'Full Stack Developer',
        company: 'TechCorp FZCO',
        contactEmail: 'careers@techcorpfzco.ae',
        applyUrl: 'https://techcorpfzco.ae/careers/1',
        description: 'Build React and Node.js apps in Dubai Internet City.',
    });
    assert.equal(cleanJob.scamRisk, 'low');
    assert.deepEqual(cleanJob.scamReasons, []);
});

test('analyzeJob combines rule scam risk with strict LLM analysis JSON and weighted score', async () => {
    const now = new Date('2026-11-29T00:00:00Z');
    const mockJob = {
        id: 99,
        title: 'Junior Node.js Developer',
        company: 'Careem',
        location: 'Dubai, UAE',
        category: 'IT',
        subCategory: 'WEB',
        fitLevel: 'FRESHER_FRIENDLY',
        visaInfo: 'VISA_PROVIDED',
        postedAtDate: '2026-11-28',
        salaryRange: 'AED 8,000',
        contactEmail: 'talent@careem.com',
        description: 'Looking for Node.js, MySQL, Docker engineer with 0-2 years experience. Employment visa provided.',
    };
    const mockProfile = {
        title: 'Junior Web Developer',
        targetRoleGroups: 'IT_SUPPORT, WEB',
        visaStatus: 'In India',
        skills: 'Node.js, React, MySQL',
        experience: 'Internship building Node.js APIs',
    };

    const res = await analyzeJob(mockJob, mockProfile, [], {
        now,
        customCaller: async () => JSON.stringify({
            requiredSkills: ['Node.js', 'MySQL', 'Docker'],
            niceToHaveSkills: ['Redis'],
            seniority: 'Fresher',
            visaRelocationHints: 'Employment visa provided',
            matchedSkills: ['Node.js', 'MySQL'],
            missingSkills: ['Docker'],
            redFlags: [],
            scamRisk: 'low',
            scamReasons: [],
            summary: 'Strong fresher backend fit with minor Docker gap.',
        }),
    });

    // 30 (role) + 20 (2/3 skills) + 25 (fresher) + 10 (visa provided) + 5 (freshness <=48h) = 90
    assert.equal(res.matchScore, 90);
    assert.equal(res.applyToday, true);
    assert.equal(res.scamRisk, 'low');
    assert.deepEqual(res.analysis.matchedSkills, ['Node.js', 'MySQL']);
    assert.deepEqual(res.analysis.missingSkills, ['Docker']);
});

test('taxonomy routes warehouse, data entry and ecommerce jobs to their own sub-categories', () => {
    const cases = [
        ['Warehouse Assistant', 'Picking, packing, forklift', 'WAREHOUSE'],
        ['Data Entry Operator', 'Back office typing', 'DATA_ENTRY'],
        ['E-commerce Operator', 'Amazon and Noon catalog listing', 'ECOM_OPS'],
    ];
    for (const [title, description, sub] of cases) {
        const r = classifyJobByRules({ title, description });
        assert.equal(r.category, 'NON_IT');
        assert.equal(r.subCategory, sub);
    }
});
